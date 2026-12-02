from typing import List, Optional, Dict, Any
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import Inspection, CorrectionRequest, ConstructionMilestone, AuditLog
from app.schemas.construction import InspectionSubmit
from app.agents.verification import verification_agent
from app.core.permissions import get_current_user_payload

router = APIRouter(prefix="/verification", tags=["Design vs Reality Verification"])

class AICompareRequest(BaseModel):
    approved_design_url: str
    site_evidence_url: str
    category: str = "FLOORING"

@router.post("/compare")
def run_ai_comparison(data: AICompareRequest):
    """
    Executes advisory visual comparison between the approved concept image
    and site photo evidence.
    """
    analysis = verification_agent.analyze_design_vs_reality(
        approved_concept_url=data.approved_design_url,
        site_evidence_url=data.site_evidence_url,
        milestone_category=data.category
    )
    return analysis

@router.post("/milestones/{milestone_id}/inspect")
def submit_official_inspection(
    milestone_id: str,
    data: InspectionSubmit,
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    ms = db.query(ConstructionMilestone).filter(ConstructionMilestone.id == milestone_id).first()
    if not ms:
        raise HTTPException(status_code=404, detail="Milestone not found")

    inspector_id = payload.get("sub", "usr_engineer")

    inspection = Inspection(
        milestone_id=milestone_id,
        inspector_id=inspector_id,
        left_reference_image_url=data.left_reference_image_url,
        right_site_evidence_url=data.right_site_evidence_url,
        ai_advisory_findings=data.ai_advisory_findings,
        checklist_results=data.checklist_results,
        inspector_decision=data.inspector_decision,
        inspector_remarks=data.inspector_remarks
    )
    db.add(inspection)
    db.flush()

    # Update milestone status based on human inspector determination
    if data.inspector_decision == "APPROVED":
        ms.status = "COMPLETED"
        ms.progress_percentage = 100.0
    elif data.inspector_decision == "CORRECTION_REQUIRED":
        ms.status = "DELAYED"
        
        # Auto-create correction ticket
        ticket = CorrectionRequest(
            inspection_id=inspection.id,
            description=data.inspector_remarks or "Correction required as per visual inspection.",
            status="OPEN"
        )
        db.add(ticket)

    # Immutable audit trail
    db.add(AuditLog(
        organization_id=payload.get("org_id", "org_plotsphere_prime"),
        actor_id=inspector_id,
        action="INSPECTION_SUBMITTED",
        entity_type="INSPECTION",
        entity_id=inspection.id,
        details={
            "milestone_id": milestone_id,
            "decision": data.inspector_decision,
            "remarks": data.inspector_remarks
        }
    ))
    db.commit()

    return {
        "success": True,
        "inspection_id": inspection.id,
        "decision": inspection.inspector_decision,
        "milestone_status": ms.status
    }

@router.get("/milestones/{milestone_id}/inspections")
def get_milestone_inspections(milestone_id: str, db: Session = Depends(get_db)):
    inspections = db.query(Inspection).filter(Inspection.milestone_id == milestone_id).all()
    return [
        {
            "id": i.id,
            "inspector_name": i.inspector.full_name if i.inspector else "Site Inspector",
            "decision": i.inspector_decision,
            "remarks": i.inspector_remarks,
            "left_reference_image_url": i.left_reference_image_url,
            "right_site_evidence_url": i.right_site_evidence_url,
            "ai_advisory_findings": i.ai_advisory_findings,
            "checklist_results": i.checklist_results,
            "inspected_at": i.inspected_at.isoformat()
        }
        for i in inspections
    ]
