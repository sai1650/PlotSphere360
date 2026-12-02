import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import DesignProject, DesignVersion, GeneratedImage, BuilderRequest, User, AuditLog, Notification, Plot
from app.schemas.ai_studio import PromptAnalysisRequest, GenerationResponse, SendToBuilderRequest
from app.agents.requirements import requirement_agent
from app.agents.design import design_agent
from app.core.permissions import get_current_user_payload

router = APIRouter(prefix="/ai-studio", tags=["AI Home Design Studio"])

@router.post("/generate", response_model=GenerationResponse)
def generate_design_concept(
    data: PromptAnalysisRequest,
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    client_id = payload.get("sub", "usr_client")
    org_id = payload.get("org_id", "org_plotsphere_prime")

    # 1. Retrieve or create DesignProject
    project = None
    if data.project_id:
        project = db.query(DesignProject).filter(DesignProject.id == data.project_id).first()
    
    if not project:
        project = DesignProject(
            organization_id=org_id,
            client_id=client_id,
            plot_id=data.plot_id,
            project_title="Architectural Concept Studio Project",
            status="REFINING"
        )
        db.add(project)
        db.commit()
        db.refresh(project)

    # 2. Extract structured preferences and intelligent clarification questions
    parsed = requirement_agent.extract_from_prompt(data.user_prompt)
    extracted = parsed["extracted"]
    clarifications = parsed["questions"]

    # 3. Determine next version number
    current_versions = db.query(DesignVersion).filter(DesignVersion.design_project_id == project.id).count()
    version_num = current_versions + 1

    # 4. Generate multi-perspective concept visual assets
    concept_images = design_agent.generate_concept_set(
        prompt=data.user_prompt,
        extracted=extracted,
        version_number=version_num
    )

    bhk_str = f"{extracted.get('bedrooms')}BHK " if extracted.get('bedrooms') else ""
    floors_str = f"{extracted.get('floors')}-floor " if extracted.get('floors') else "single-story "
    style_str = extracted.get('house_style', 'simple').capitalize()
    prop_str = extracted.get('property_type', 'house').capitalize()
    facing_str = f" with {extracted.get('facing_direction').capitalize()} facing" if extracted.get('facing_direction') else ""
    features_list = extracted.get('required_features', [])
    features_str = f" featuring {', '.join(features_list)}" if features_list else ""
    excluded_list = extracted.get('excluded_features', [])
    excluded_str = f" (strictly excluding {', '.join(excluded_list)})" if excluded_list else ""

    concept_summary = f"{style_str} {floors_str}{bhk_str}{prop_str}{facing_str}{features_str}{excluded_str}."

    # 5. Persist DesignVersion
    version = DesignVersion(
        design_project_id=project.id,
        version_number=version_num,
        user_prompt=data.user_prompt,
        extracted_specifications=extracted,
        clarification_qa=clarifications,
        concept_summary=concept_summary,
        is_client_selected=False
    )
    db.add(version)
    db.commit()
    db.refresh(version)

    # 6. Persist Generated Images
    saved_images = []
    for img_meta in concept_images:
        img_record = GeneratedImage(
            design_version_id=version.id,
            image_url=img_meta["image_url"],
            prompt_used=img_meta["prompt_used"],
            perspective=img_meta["perspective"],
            generation_provider=img_meta["generation_provider"],
            is_concept_visualization=True
        )
        db.add(img_record)
        saved_images.append({
            "id": img_record.id,
            "title": img_meta["title"],
            "image_url": img_record.image_url,
            "perspective": img_record.perspective,
            "prompt_used": img_record.prompt_used,
            "generation_provider": img_record.generation_provider,
            "is_concept_visualization": True,
            "spec_tags": img_meta.get("spec_tags", [])
        })
    db.commit()

    return GenerationResponse(
        version_id=version.id,
        project_id=project.id,
        version_number=version.version_number,
        user_prompt=version.user_prompt,
        concept_summary=concept_summary,
        extracted_specifications=extracted,
        clarification_questions=clarifications,
        images=saved_images,
        disclaimer="Concept visual demonstration only. Non-structural architectural visualization."
    )

@router.get("/projects/{project_id}/versions")
def get_project_versions(project_id: str, db: Session = Depends(get_db)):
    versions = (
        db.query(DesignVersion)
        .filter(DesignVersion.design_project_id == project_id)
        .order_by(DesignVersion.version_number.desc())
        .all()
    )
    result = []
    for v in versions:
        imgs = db.query(GeneratedImage).filter(GeneratedImage.design_version_id == v.id).all()
        result.append({
            "version_id": v.id,
            "version_number": v.version_number,
            "user_prompt": v.user_prompt,
            "concept_summary": v.concept_summary,
            "extracted_specifications": v.extracted_specifications,
            "clarification_qa": v.clarification_qa,
            "is_client_selected": v.is_client_selected,
            "created_at": v.created_at.isoformat(),
            "images": [
                {
                    "id": i.id,
                    "image_url": i.image_url,
                    "perspective": i.perspective,
                    "prompt_used": i.prompt_used,
                    "is_concept_visualization": i.is_concept_visualization
                }
                for i in imgs
            ]
        })
    return result

@router.post("/versions/{version_id}/select")
def select_approved_concept(
    version_id: str,
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    version = db.query(DesignVersion).filter(DesignVersion.id == version_id).first()
    if not version:
        raise HTTPException(status_code=404, detail="Version not found")

    # Reset all versions for this project
    db.query(DesignVersion).filter(
        DesignVersion.design_project_id == version.design_project_id
    ).update({"is_client_selected": False})

    version.is_client_selected = True
    
    # Update project status
    project = db.query(DesignProject).filter(DesignProject.id == version.design_project_id).first()
    if project:
        project.status = "APPROVED_BY_CLIENT"

    db.commit()
    return {"success": True, "message": "Design concept selected as client approved design."}

@router.post("/send-to-builder")
def send_design_to_builder(
    data: SendToBuilderRequest,
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    client_id = payload.get("sub", "usr_client")
    version = db.query(DesignVersion).filter(DesignVersion.id == data.version_id).first()
    if not version:
        raise HTTPException(status_code=404, detail="Design version not found")

    project = db.query(DesignProject).filter(DesignProject.id == version.design_project_id).first()
    builder_id = data.builder_id or "usr_builder"

    req = BuilderRequest(
        client_id=client_id,
        builder_id=builder_id,
        design_version_id=version.id,
        plot_id=project.plot_id if project else None,
        status="SUBMITTED",
        requirements_brief={
            "project_title": project.project_title if project else "Custom Residence",
            "prompt": version.user_prompt,
            "extracted_specs": version.extracted_specifications,
            "concept_summary": version.concept_summary,
            "client_notes": data.notes or "Please provide itemized quotation and estimated construction schedule."
        },
        target_budget=data.target_budget or 320000.0
    )
    db.add(req)
    db.flush()
    
    if project:
        project.status = "SENT_TO_BUILDER"

    # Create builder notification per Part 6
    client_user = db.query(User).filter(User.id == client_id).first()
    client_name = client_user.full_name if client_user else "Client"
    plot_num = "Plot"
    if project and project.plot_id:
        plot_obj = db.query(Plot).filter(Plot.id == project.plot_id).first()
        if plot_obj:
            plot_num = f"Plot {plot_obj.plot_number}"

    notif = Notification(
        user_id=builder_id,
        title="New Design Request Received",
        message=f"New request from {client_name} — {plot_num} — {version.concept_summary[:70]}",
        notification_type="BUILDER_REQUEST",
        link_url="/builder/requests"
    )
    db.add(notif)

    # Audit log
    db.add(AuditLog(
        organization_id=payload.get("org_id", "org_plotsphere_prime"),
        actor_id=client_id,
        action="DESIGN_SENT_TO_BUILDER",
        entity_type="BUILDER_REQUEST",
        entity_id=req.id,
        details={"builder_id": builder_id, "version_id": version.id}
    ))
    db.commit()

    return {
        "success": True,
        "message": "Requirements packet and approved concept successfully transmitted to builder.",
        "builder_request_id": req.id,
        "status": "SUBMITTED"
    }

class AssistantChatInput(PromptAnalysisRequest):
    message: Optional[str] = None
    language: Optional[str] = "en"

@router.post("/assistant-chat")
def assistant_chat_endpoint(
    data: dict,
    db: Session = Depends(get_db)
):
    msg = data.get("message", "")
    return requirement_agent.process_chat_query(msg, db)
