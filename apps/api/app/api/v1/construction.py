import uuid
from datetime import datetime, timezone
from typing import List, Optional
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import (
    ConstructionProject, ConstructionMilestone, SiteEvidence, Inspection, CorrectionRequest, AuditLog, User
)
from app.schemas.construction import MilestoneUpdate, EvidenceUpload
from app.core.permissions import get_current_user_payload

router = APIRouter(prefix="/construction", tags=["Construction Tracking"])

class ProjectIssueReport(BaseModel):
    issue_text: str
    milestone_id: Optional[str] = None

@router.get("/projects")
def list_projects(payload: dict = Depends(get_current_user_payload), db: Session = Depends(get_db)):
    projects = db.query(ConstructionProject).all()
    results = []
    for p in projects:
        results.append({
            "id": p.id,
            "project_title": p.project_title,
            "plot_id": p.plot_id,
            "client_name": p.client.full_name if p.client else "Client",
            "builder_name": p.builder.full_name if p.builder else "Sri Balaji Mega Infra",
            "overall_progress_percentage": p.overall_progress_percentage,
            "status": p.status,
            "start_date": p.start_date.isoformat() if p.start_date else None,
            "target_handover_date": p.target_handover_date.isoformat() if p.target_handover_date else None
        })
    return results

@router.get("/active")
def get_active_project_dashboard(payload: dict = Depends(get_current_user_payload), db: Session = Depends(get_db)):
    """Retrieve the active construction project dashboard for the current customer or primary venture."""
    client_id = payload.get("sub", "usr_client")
    project = db.query(ConstructionProject).filter(ConstructionProject.client_id == client_id).first()
    if not project:
        project = db.query(ConstructionProject).first()
    if not project:
        raise HTTPException(status_code=404, detail="No active construction project found.")
    return get_project_dashboard(project_id=project.id, db=db)

@router.post("/projects/{project_id}/issues")
def report_project_issue(
    project_id: str,
    data: ProjectIssueReport,
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    project = db.query(ConstructionProject).filter(ConstructionProject.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    actor_id = payload.get("sub", "usr_client")
    ms_id = data.milestone_id
    if not ms_id:
        curr_ms = db.query(ConstructionMilestone).filter(
            ConstructionMilestone.construction_project_id == project.id,
            ConstructionMilestone.status.in_(["IN_PROGRESS", "VERIFICATION_PENDING"])
        ).first()
        ms_id = curr_ms.id if curr_ms else None

    ticket_id = str(uuid.uuid4())
    if ms_id:
        inspection = Inspection(
            milestone_id=ms_id,
            inspector_id=project.site_engineer_id or actor_id,
            left_reference_image_url="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c",
            right_site_evidence_url="https://images.unsplash.com/photo-1600585154526-990dced4db0d",
            inspector_decision="CORRECTION_REQUIRED",
            inspector_remarks=f"Customer Reported Quality Concern: {data.issue_text}"
        )
        db.add(inspection)
        db.flush()

        ticket = CorrectionRequest(
            id=ticket_id,
            inspection_id=inspection.id,
            description=data.issue_text,
            status="OPEN"
        )
        db.add(ticket)

    db.add(AuditLog(
        organization_id=payload.get("org_id", "org_plotsphere_prime"),
        actor_id=actor_id,
        action="CONSTRUCTION_ISSUE_REPORTED",
        entity_type="CONSTRUCTION_PROJECT",
        entity_id=project.id,
        details={
            "issue_text": data.issue_text,
            "milestone_id": ms_id,
            "ticket_id": ticket_id
        }
    ))
    db.commit()

    return {
        "success": True,
        "message": "Problem reported and dispatched to site engineer.",
        "ticket_id": ticket_id,
        "project_id": project.id,
        "status": "OPEN"
    }

@router.get("/projects/{project_id}")
def get_project_dashboard(project_id: str, db: Session = Depends(get_db)):
    project = db.query(ConstructionProject).filter(ConstructionProject.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    milestones = (
        db.query(ConstructionMilestone)
        .filter(ConstructionMilestone.construction_project_id == project.id)
        .order_by(ConstructionMilestone.sequence_order)
        .all()
    )

    ms_data = []
    for m in milestones:
        ev = db.query(SiteEvidence).filter(SiteEvidence.milestone_id == m.id).all()
        ms_data.append({
            "id": m.id,
            "name": m.milestone_name,
            "sequence_order": m.sequence_order,
            "weight_percentage": m.weight_percentage,
            "progress_percentage": m.progress_percentage,
            "status": m.status,
            "start_date": m.start_date.isoformat() if m.start_date else None,
            "target_completion_date": m.target_completion_date.isoformat() if m.target_completion_date else None,
            "actual_completion_date": m.actual_completion_date.isoformat() if m.actual_completion_date else None,
            "notes": m.notes,
            "evidence_count": len(ev),
            "evidence": [
                {
                    "id": e.id,
                    "media_url": e.media_url,
                    "media_type": e.media_type,
                    "room_tag": e.room_tag,
                    "caption": e.caption,
                    "captured_at": e.captured_at.isoformat()
                }
                for e in ev
            ]
        })

    return {
        "id": project.id,
        "title": project.project_title,
        "plot_id": project.plot_id,
        "client_name": project.client.full_name if project.client else "Client",
        "builder_name": project.builder.full_name if project.builder else "Sri Balaji Mega Infra",
        "engineer_name": project.site_engineer.full_name if project.site_engineer else "Kavita Reddy, M.Tech",
        "overall_progress_percentage": project.overall_progress_percentage,
        "status": project.status,
        "start_date": project.start_date.isoformat() if project.start_date else None,
        "target_handover_date": project.target_handover_date.isoformat() if project.target_handover_date else None,
        "milestones": ms_data
    }

@router.patch("/milestones/{milestone_id}")
def update_milestone_progress(
    milestone_id: str,
    data: MilestoneUpdate,
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    """
    Updates milestone progress and recalculates the weighted overall project progress dynamically:
    Overall Progress = Sum(Milestone.weight_percentage * (Milestone.progress_percentage / 100))
    """
    ms = db.query(ConstructionMilestone).filter(ConstructionMilestone.id == milestone_id).first()
    if not ms:
        raise HTTPException(status_code=404, detail="Milestone not found")

    ms.progress_percentage = min(100.0, max(0.0, data.progress_percentage))
    ms.status = data.status
    if data.notes:
        ms.notes = data.notes
    if ms.progress_percentage == 100.0 and not ms.actual_completion_date:
        ms.actual_completion_date = datetime.now(timezone.utc)

    # Dynamic weighted calculation
    all_milestones = db.query(ConstructionMilestone).filter(
        ConstructionMilestone.construction_project_id == ms.construction_project_id
    ).all()
    
    total_weighted_progress = 0.0
    for item in all_milestones:
        weight = item.weight_percentage or 0.0
        prog = item.progress_percentage if item.id != ms.id else ms.progress_percentage
        total_weighted_progress += weight * (prog / 100.0)

    project = db.query(ConstructionProject).filter(
        ConstructionProject.id == ms.construction_project_id
    ).first()
    if project:
        project.overall_progress_percentage = round(total_weighted_progress, 1)

    # Audit log
    db.add(AuditLog(
        organization_id=payload.get("org_id", "org_plotsphere_prime"),
        actor_id=payload.get("sub"),
        action="MILESTONE_UPDATED",
        entity_type="CONSTRUCTION_MILESTONE",
        entity_id=ms.id,
        details={
            "milestone": ms.milestone_name,
            "new_progress": ms.progress_percentage,
            "new_status": ms.status,
            "overall_project_progress": project.overall_progress_percentage if project else 0
        }
    ))
    db.commit()

    return {
        "success": True,
        "milestone_id": ms.id,
        "milestone_progress": ms.progress_percentage,
        "milestone_status": ms.status,
        "calculated_overall_progress": project.overall_progress_percentage if project else 0.0
    }

@router.post("/milestones/{milestone_id}/evidence")
def upload_site_evidence(
    milestone_id: str,
    data: EvidenceUpload,
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    ms = db.query(ConstructionMilestone).filter(ConstructionMilestone.id == milestone_id).first()
    if not ms:
        raise HTTPException(status_code=404, detail="Milestone not found")

    evidence = SiteEvidence(
        milestone_id=milestone_id,
        uploader_id=payload.get("sub", "usr_engineer"),
        media_url=data.media_url,
        media_type=data.media_type,
        room_tag=data.room_tag,
        caption=data.caption,
        gps_coordinates=data.gps_coordinates
    )
    db.add(evidence)
    db.commit()
    db.refresh(evidence)

    return {
        "success": True,
        "evidence_id": evidence.id,
        "media_url": evidence.media_url,
        "captured_at": evidence.captured_at.isoformat()
    }
