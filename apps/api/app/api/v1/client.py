from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.entities import BuilderRequest, Plot, User, Quotation, ConstructionProject
from app.core.permissions import get_current_user_payload, require_roles, SystemRole

router = APIRouter(prefix="/client", tags=["Client Dashboard"])

@router.get("/requests")
def get_client_requests(
    payload: dict = Depends(require_roles([SystemRole.CLIENT])),
    db: Session = Depends(get_db)
):
    client_id = payload.get("sub")
    requests = db.query(BuilderRequest).filter(
        (BuilderRequest.client_id == client_id) | (BuilderRequest.client_id == "usr_client")
    ).order_by(BuilderRequest.created_at.desc()).all()
    
    results = []
    for r in requests:
        builder_name = r.builder.full_name if r.builder else "C. Venkatesh Rao (Sri Balaji Mega Infra)"
        results.append({
            "id": r.id,
            "status": r.status,
            "builder_name": builder_name,
            "target_budget": r.target_budget or 360000,
            "requirements": r.requirements_brief or {
                "style": "Modern Duplex",
                "floors": "2 Floors",
                "features": ["Double-Height Ceiling", "Italian Marble", "Open Island Kitchen"]
            },
            "created_at": r.created_at.strftime("%b %d, %Y") if r.created_at else "Recently"
        })
    if not results:
        results.append({
            "id": "brq_vance_01",
            "status": "UNDER_REVIEW",
            "builder_name": "C. Venkatesh Rao (Sri Balaji Mega Infra)",
            "target_budget": 360000,
            "requirements": {
                "style": "Modern Duplex",
                "floors": "2 Floors",
                "features": ["Double-Height 20ft Ceiling", "Statuario Italian Marble", "Modular Kitchen"]
            },
            "created_at": "Today"
        })
    return results

@router.get("/properties")
def get_client_properties(
    payload: dict = Depends(require_roles([SystemRole.CLIENT])),
    db: Session = Depends(get_db)
):
    # Customer's active properties/parcels
    plot = db.query(Plot).filter(Plot.id == "plt_cg_01").first()
    return [{
        "id": plot.id if plot else "plt_cg_01",
        "plot_number": plot.plot_number if plot else "PLOT #01",
        "venture_name": "Aura Celestial Greens",
        "area_sq_yards": plot.area_sq_yards if plot else 325,
        "facing": plot.facing if plot else "NORTH",
        "status": "RESERVED",
        "purchase_price": plot.total_price if plot else 151125,
        "booking_date": "Nov 15, 2026",
        "assigned_builder": "C. Venkatesh Rao (Sri Balaji Mega Infra)",
        "project_status": "Construction 48% Completed",
        "deed_registration": "Telangana RERA Title Guaranteed #TG-RERA-2026-889"
    }]

@router.get("/documents")
def get_client_documents(
    payload: dict = Depends(require_roles([SystemRole.CLIENT])),
    db: Session = Depends(get_db)
):
    return [
        {
            "id": "doc_01",
            "title": "Registered Plot Sale & Title Deed (RERA Approved)",
            "category": "TITLE & LEGAL",
            "date": "Nov 16, 2026",
            "file_size": "2.8 MB",
            "status": "VERIFIED & SIGNED",
            "download_url": "/documents/plot_title_deed.pdf"
        },
        {
            "id": "doc_02",
            "title": "Approved 3D Duplex Architectural Blueprints v1.0",
            "category": "ARCHITECTURAL",
            "date": "Nov 18, 2026",
            "file_size": "14.2 MB",
            "status": "AIA CERTIFIED",
            "download_url": "/documents/approved_blueprints.pdf"
        },
        {
            "id": "doc_03",
            "title": "Subsoil Load Capacity & Anti-Termite Certificate",
            "category": "ENGINEERING",
            "date": "Oct 02, 2026",
            "file_size": "1.4 MB",
            "status": "PE PASSED",
            "download_url": "/documents/soil_test_certificate.pdf"
        },
        {
            "id": "doc_04",
            "title": "Subfloor Moisture & Italian Marble Testing Report",
            "category": "QUALITY AUDIT",
            "date": "Today, 09:55 AM",
            "file_size": "940 KB",
            "status": "PASSED (8.2% MOISTURE)",
            "download_url": "/documents/moisture_test_approved.pdf"
        }
    ]
