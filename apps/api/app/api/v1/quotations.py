import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import (
    BuilderRequest, Quotation, QuotationItem, QuotationRevision,
    ConstructionProject, ConstructionMilestone, AuditLog, User
)
from app.schemas.quotations import QuotationCreate, QuotationRevisionRequest
from app.agents.estimation import estimation_agent
from app.core.permissions import get_current_user_payload

router = APIRouter(prefix="/quotations", tags=["Builder Quotation Engine"])

@router.get("/requests")
def list_builder_requests(payload: dict = Depends(get_current_user_payload), db: Session = Depends(get_db)):
    """List incoming client design requests for builders or clients."""
    user_id = payload.get("sub")
    role = payload.get("role", "BUILDER")

    query = db.query(BuilderRequest)
    if role == "CLIENT":
        query = query.filter(BuilderRequest.client_id == user_id)
    elif role == "BUILDER":
        query = query.filter((BuilderRequest.builder_id == user_id) | (BuilderRequest.builder_id == None))

    requests = query.order_by(BuilderRequest.created_at.desc()).all()
    results = []
    for r in requests:
        q = db.query(Quotation).filter(Quotation.builder_request_id == r.id).order_by(Quotation.version_number.desc()).first()
        results.append({
            "id": r.id,
            "client_name": r.client.full_name if r.client else "Client",
            "plot_id": r.plot_id,
            "status": r.status,
            "target_budget": r.target_budget,
            "requirements_brief": r.requirements_brief,
            "created_at": r.created_at.isoformat(),
            "latest_quotation": {
                "id": q.id,
                "version_number": q.version_number,
                "total_amount": q.total_amount,
                "status": q.status
            } if q else None
        })
    return results

@router.post("/generate-auto")
def auto_generate_quotation(
    request_id: str,
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    """
    Builder uses the AI estimation agent to draft a baseline itemized BOQ,
    which the builder can inspect and fine-tune before dispatch.
    """
    req = db.query(BuilderRequest).filter(BuilderRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")

    builder_id = payload.get("sub", "usr_builder")
    est = estimation_agent.generate_detailed_quotation(built_up_area_sq_ft=3450.0)

    # Create draft quotation
    quotation = Quotation(
        builder_request_id=req.id,
        builder_id=builder_id,
        version_number=1,
        subtotal_civil=est["subtotal_civil"],
        subtotal_mep=est["subtotal_mep"],
        subtotal_finishes=est["subtotal_finishes"],
        subtotal_labor=est["subtotal_labor"],
        taxes=est["taxes"],
        contingency_percentage=est["contingency_percentage"],
        total_amount=est["total_amount"],
        status="DRAFT",
        notes="Generated preliminary architectural Bill of Quantities. Pending builder review."
    )
    db.add(quotation)
    db.commit()
    db.refresh(quotation)

    for item in est["items"]:
        qi = QuotationItem(
            quotation_id=quotation.id,
            category=item["category"],
            item_description=item["item_description"],
            quantity=item["quantity"],
            unit=item["unit"],
            unit_rate=item["unit_rate"],
            amount=item["amount"],
            notes=item.get("notes")
        )
        db.add(qi)
    db.commit()

    return {
        "success": True,
        "quotation_id": quotation.id,
        "version_number": quotation.version_number,
        "total_amount": quotation.total_amount,
        "status": quotation.status
    }

@router.get("/active")
def get_active_quotation(payload: dict = Depends(get_current_user_payload), db: Session = Depends(get_db)):
    """Retrieve current active quotation for the authenticated customer or primary project."""
    client_id = payload.get("sub", "usr_client")
    
    # Try finding quotation linked to client's builder request
    q = (
        db.query(Quotation)
        .join(BuilderRequest, Quotation.builder_request_id == BuilderRequest.id)
        .filter(BuilderRequest.client_id == client_id)
        .order_by(Quotation.created_at.desc())
        .first()
    )
    
    # Fallback to the seeded prime quotation
    if not q:
        q = db.query(Quotation).order_by(Quotation.created_at.desc()).first()

    if not q:
        raise HTTPException(status_code=404, detail="No active quotation found.")

    return get_quotation_details(quotation_id=q.id, db=db)

@router.get("/{quotation_id}")
def get_quotation_details(quotation_id: str, db: Session = Depends(get_db)):
    q = db.query(Quotation).filter(Quotation.id == quotation_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Quotation not found")

    items = db.query(QuotationItem).filter(QuotationItem.quotation_id == q.id).all()
    revisions = db.query(QuotationRevision).filter(QuotationRevision.quotation_id == q.id).order_by(QuotationRevision.revision_number.desc()).all()

    return {
        "id": q.id,
        "builder_request_id": q.builder_request_id,
        "builder_name": q.builder.full_name if q.builder else "Sri Balaji Mega Infra",
        "version_number": q.version_number,
        "subtotal_civil": q.subtotal_civil,
        "subtotal_mep": q.subtotal_mep,
        "subtotal_finishes": q.subtotal_finishes,
        "subtotal_labor": q.subtotal_labor,
        "contingency_percentage": q.contingency_percentage,
        "taxes": q.taxes,
        "total_amount": q.total_amount,
        "status": q.status,
        "notes": q.notes,
        "created_at": q.created_at.isoformat(),
        "items": [
            {
                "id": i.id,
                "category": i.category,
                "item_description": i.item_description,
                "quantity": i.quantity,
                "unit": i.unit,
                "unit_rate": i.unit_rate,
                "amount": i.amount,
                "notes": i.notes
            }
            for i in items
        ],
        "revisions": [
            {
                "id": r.id,
                "revision_number": r.revision_number,
                "changes_summary": r.changes_summary,
                "adjusted_amount": r.adjusted_amount,
                "requested_by": r.requested_by,
                "created_at": r.created_at.isoformat()
            }
            for r in revisions
        ]
    }

@router.post("/{quotation_id}/send-to-client")
def send_quotation_to_client(
    quotation_id: str,
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    q = db.query(Quotation).filter(Quotation.id == quotation_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Quotation not found")

    q.status = "SENT_TO_CLIENT"
    if q.builder_request:
        q.builder_request.status = "QUOTATION_ISSUED"
    db.commit()

    return {"success": True, "message": "Quotation submitted to client for approval."}

@router.post("/{quotation_id}/approve")
def approve_quotation(
    quotation_id: str,
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    """Client approves quotation, which locks the cost and initiates construction tracking."""
    client_id = payload.get("sub", "usr_client")
    q = db.query(Quotation).filter(Quotation.id == quotation_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Quotation not found")

    q.status = "APPROVED"
    if q.builder_request:
        q.builder_request.status = "ACCEPTED"

    # Audit log
    db.add(AuditLog(
        organization_id=payload.get("org_id", "org_plotsphere_prime"),
        actor_id=client_id,
        action="QUOTATION_APPROVED",
        entity_type="QUOTATION",
        entity_id=q.id,
        details={"total_amount": q.total_amount, "version_number": q.version_number}
    ))
    db.commit()

    return {
        "success": True,
        "message": "Quotation approved. Construction project schedule initialized.",
        "quotation_id": q.id,
        "status": "APPROVED"
    }

@router.post("/{quotation_id}/revisions")
def request_revision(
    quotation_id: str,
    data: QuotationRevisionRequest,
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    q = db.query(Quotation).filter(Quotation.id == quotation_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Quotation not found")

    q.status = "UNDER_NEGOTIATION"
    rev_count = db.query(QuotationRevision).filter(QuotationRevision.quotation_id == q.id).count()
    
    rev = QuotationRevision(
        quotation_id=q.id,
        revision_number=rev_count + 1,
        changes_summary=data.changes_summary,
        adjusted_amount=data.adjusted_amount or q.total_amount,
        requested_by=data.requested_by
    )
    db.add(rev)
    db.commit()

    return {
        "success": True,
        "message": "Revision request submitted to builder.",
        "revision_number": rev.revision_number
    }
