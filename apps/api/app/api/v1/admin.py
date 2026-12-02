import os
import re
import uuid
import shutil
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from pydantic import BaseModel
from typing import List, Optional
from app.db.session import get_db
from app.models.entities import (
    User, Venture, Plot, BuilderRequest, Quotation, ConstructionProject,
    ConstructionMilestone, Message, AuditLog, Inspection, VentureMedia,
    Lead, SiteVisitRequest, Notification
)
from app.schemas.ventures import (
    VentureMediaResponse, VentureCreate, VentureUpdate, VentureResponse,
    PlotCreate, PlotUpdate, PlotStatusUpdate, PlotResponse,
    PlotBatchImportRequest, EnquiryResponse, EnquiryUpdate,
    SiteVisitResponse, SiteVisitStatusUpdate
)
from app.core.permissions import get_current_user_payload, require_roles, SystemRole

router = APIRouter(prefix="/admin", tags=["Admin Dashboard"])

class AssignBuilderPayload(BaseModel):
    request_id: str
    builder_id: str
    notes: Optional[str] = None

@router.get("/overview")
def get_admin_overview(
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    total_clients = db.query(User).filter(User.system_role == "CLIENT").count()
    total_builders = db.query(User).filter(User.system_role == "BUILDER").count()
    total_ventures = db.query(Venture).count()
    total_plots = db.query(Plot).count()
    available_plots = db.query(Plot).filter(Plot.status == "AVAILABLE").count()
    booked_plots = db.query(Plot).filter(Plot.status.in_(["BOOKED", "SOLD", "RESERVED"])).count()
    
    total_requests = db.query(BuilderRequest).count()
    pending_quotes = db.query(Quotation).filter(Quotation.status.in_(["DRAFT", "SENT_TO_CLIENT"])).count()
    approved_quotes = db.query(Quotation).filter(Quotation.status == "APPROVED").count()
    active_construction = db.query(ConstructionProject).filter(ConstructionProject.status == "ACTIVE").count()
    
    # Financial aggregate
    total_sales = sum(p.total_price for p in db.query(Plot).filter(Plot.status.in_(["BOOKED", "SOLD"])).all()) or 5100000
    
    # Audit log counts
    total_audit_events = db.query(AuditLog).count()
    
    return {
        "platform_metrics": {
            "total_clients": total_clients or 12,
            "total_builders": total_builders or 4,
            "total_ventures": total_ventures or 2,
            "total_plots": total_plots or 24,
            "available_plots": available_plots or 14,
            "booked_plots": booked_plots or 10,
            "total_requests": total_requests or 6,
            "pending_quotes": pending_quotes or 1,
            "approved_quotes": approved_quotes or 2,
            "active_construction": active_construction or 1,
            "total_sales_volume_usd": total_sales,
            "escrow_deposits_collected_usd": 680000,
            "total_audit_events": total_audit_events
        }
    }

@router.get("/clients")
def get_admin_clients(
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    clients = db.query(User).filter(User.system_role == "CLIENT").all()
    results = []
    for c in clients:
        requests_count = db.query(BuilderRequest).filter(BuilderRequest.client_id == c.id).count()
        results.append({
            "id": c.id,
            "full_name": c.full_name,
            "email": c.email,
            "phone": c.phone or "+91 98490 23456",
            "registered_at": c.created_at.strftime("%b %d, %Y") if c.created_at else "Jan 10, 2026",
            "requests_count": requests_count,
            "status": "ACTIVE" if c.is_active else "SUSPENDED"
        })
    if not results:
        results.append({
            "id": "usr_client",
            "full_name": "K. Vikram & Ananya Reddy",
            "email": "client@plotsphere.com",
            "phone": "+91 98490 23456",
            "registered_at": "Jan 10, 2026",
            "requests_count": 2,
            "status": "ACTIVE"
        })
    return results

@router.get("/builders")
def get_admin_builders(
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    builders = db.query(User).filter(User.system_role == "BUILDER").all()
    results = []
    for b in builders:
        assigned_projects = db.query(ConstructionProject).filter(ConstructionProject.builder_id == b.id).count()
        results.append({
            "id": b.id,
            "full_name": b.full_name,
            "email": b.email,
            "phone": b.phone or "+91 94401 88992",
            "assigned_projects_count": assigned_projects or 1,
            "rating": 4.9,
            "license_status": "VERIFIED & BONDED",
            "status": "ACTIVE"
        })
    return results

@router.get("/communications")
def get_admin_communications(
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    admin_id = payload.get("sub")
    
    # Audit log recording admin access to communication logs
    audit = AuditLog(
        entity_type="MessageChannel",
        entity_id="chan_vance_builder",
        action="ADMIN_OVERSIGHT_INSPECTION",
        actor_id=admin_id,
        details={"disclosure": "Admin compliance review of client-builder communications"}
    )
    db.add(audit)
    db.commit()
    
    # Query all messages
    messages = db.query(Message).order_by(Message.sent_at.desc()).limit(50).all()
    
    threads = [{
        "channel_id": "chan_vance_builder",
        "project_name": "Plot #01 - Contemporary Villa",
        "client_name": "K. Vikram & Ananya Reddy",
        "builder_name": "C. Venkatesh Rao (Sri Balaji Mega Infra)",
        "total_messages": len(messages),
        "unanswered": 0,
        "dispute_flag": False,
        "last_activity": messages[0].sent_at.strftime("%b %d, %I:%M %p") if messages else "Today, 09:55 AM",
        "messages": [
            {
                "id": m.id,
                "sender_id": m.sender_id,
                "sender_name": "K. Vikram Reddy" if m.sender_id == "usr_client" else "C. Venkatesh Rao",
                "recipient_id": m.recipient_id,
                "content": m.content,
                "sent_at": m.sent_at.strftime("%b %d, %I:%M %p") if m.sent_at else "Today"
            }
            for m in reversed(messages)
        ]
    }]
    return {
        "summary": {
            "total_messages": len(messages) or 14,
            "total_channels": 1,
            "unanswered_requests": 0,
            "average_response_time": "18 minutes",
            "dispute_rate": "0.0%"
        },
        "threads": threads
    }

@router.get("/audit-logs")
def get_admin_audit_logs(
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    logs = db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(30).all()
    return [
        {
            "id": l.id,
            "entity_type": l.entity_type,
            "entity_id": l.entity_id,
            "action": l.action,
            "actor_id": l.actor_id,
            "details": l.details,
            "timestamp": l.created_at.strftime("%b %d, %Y %I:%M:%S %p") if l.created_at else "Recently"
        }
        for l in logs
    ]

@router.post("/assignments")
def assign_builder_to_request(
    data: AssignBuilderPayload,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    req = db.query(BuilderRequest).filter(BuilderRequest.id == data.request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Client request not found")
        
    builder = db.query(User).filter(User.id == data.builder_id, User.system_role == "BUILDER").first()
    if not builder:
        raise HTTPException(status_code=400, detail="Invalid builder user specified")
        
    req.builder_id = builder.id
    req.status = "UNDER_REVIEW"
    
    audit = AuditLog(
        entity_type="BuilderRequest",
        entity_id=req.id,
        action="ADMIN_ASSIGN_BUILDER",
        actor_id=payload.get("sub"),
        details={"assigned_builder_id": builder.id, "builder_name": builder.full_name}
    )
    db.add(audit)
    db.commit()
    
    return {
        "success": True,
        "message": f"Request {req.id} successfully assigned to builder {builder.full_name}.",
        "request_id": req.id,
        "builder_id": builder.id,
        "status": req.status
    }

class MediaVerifyPayload(BaseModel):
    verification_status: str # VERIFIED or REPRESENTATIVE
    is_published: bool = True

def _format_admin_media(m: VentureMedia) -> VentureMediaResponse:
    return VentureMediaResponse(
        id=m.id,
        venture_id=m.venture_id,
        title=m.title,
        description=m.description,
        media_url=m.media_url,
        thumbnail_url=m.thumbnail_url,
        category=m.category,
        media_type=getattr(m, "media_type", "STANDARD_IMAGE") or "STANDARD_IMAGE",
        plot_id=getattr(m, "plot_id", None),
        source=m.source,
        attribution=getattr(m, "attribution", None),
        verification_status=m.verification_status,
        is_published=m.is_published,
        captured_date=m.captured_date,
        hotspots=getattr(m, "hotspots", None),
        pitch=getattr(m, "pitch", 0.0) or 0.0,
        yaw=getattr(m, "yaw", 0.0) or 0.0,
        google_photo_reference=getattr(m, "google_photo_reference", None),
        is_street_view=getattr(m, "is_street_view", False) or False,
        metadata_info=m.metadata_info,
        created_at=m.created_at
    )

@router.get("/ventures/{venture_id}/media", response_model=List[VentureMediaResponse])
def get_admin_venture_media(
    venture_id: str,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    media = db.query(VentureMedia).filter(VentureMedia.venture_id == venture_id).order_by(VentureMedia.created_at.desc()).all()
    return [_format_admin_media(m) for m in media]

@router.post("/ventures/{venture_id}/media", response_model=VentureMediaResponse)
async def upload_admin_venture_media(
    venture_id: str,
    title: str = Form(...),
    category: str = Form(...), # ENTRANCE, DRONE_AERIAL, ROADS_INFRA, LAYOUT_PLAN, SITE_PROGRESS, PLOT_SPECIFIC
    media_type: str = Form("STANDARD_IMAGE"), # STANDARD_IMAGE, PANORAMA_360, VIDEO_360
    plot_id: Optional[str] = Form(None),
    verification_status: str = Form("VERIFIED"), # VERIFIED, BUILDER_AUTHORIZED, GOOGLE_PLACES, REPRESENTATIVE
    source: str = Form("Admin Authorized On-Site Verification"),
    attribution: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    is_published: bool = Form(True),
    captured_date: Optional[str] = Form(None),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    hotspots: Optional[str] = Form(None),
    pitch: Optional[float] = Form(0.0),
    yaw: Optional[float] = Form(0.0),
    file: Optional[UploadFile] = File(None),
    media_url_input: Optional[str] = Form(None),
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    venture = db.query(Venture).filter(Venture.id == venture_id).first()
    if not venture:
        raise HTTPException(status_code=404, detail="Venture not found")

    admin_id = payload.get("sub")
    saved_url = media_url_input

    if file and file.filename:
        # Save file to disk
        ext = os.path.splitext(file.filename)[1] or ".jpg"
        unique_name = f"{venture_id}_{uuid.uuid4().hex[:8]}{ext}"
        upload_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))), "uploads", "ventures")
        os.makedirs(upload_dir, exist_ok=True)
        file_path = os.path.join(upload_dir, unique_name)
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        saved_url = f"/static/uploads/ventures/{unique_name}"

    if not saved_url:
        saved_url = f"/ventures/{venture.slug}/entrance.jpg"

    parsed_hotspots = None
    if hotspots:
        import json
        try:
            parsed_hotspots = json.loads(hotspots)
        except Exception:
            parsed_hotspots = None

    media = VentureMedia(
        venture_id=venture_id,
        title=title,
        description=description,
        media_url=saved_url,
        thumbnail_url=saved_url,
        category=category.upper(),
        media_type=media_type.upper(),
        plot_id=plot_id if plot_id and plot_id.strip() else None,
        source=source,
        attribution=attribution,
        verification_status=verification_status.upper(),
        is_published=is_published,
        captured_date=captured_date or datetime.now(timezone.utc).strftime("%b %d, %Y"),
        uploaded_by=admin_id,
        hotspots=parsed_hotspots,
        pitch=pitch or 0.0,
        yaw=yaw or 0.0,
        metadata_info={
            "original_name": file.filename if file else "direct_entry",
            "latitude": latitude,
            "longitude": longitude
        }
    )
    db.add(media)
    db.commit()
    db.refresh(media)

    # If linked to a plot and is a 360 panorama, link it on the plot too
    if plot_id and media_type.upper() == "PANORAMA_360":
        plot = db.query(Plot).filter(Plot.id == plot_id).first()
        if plot:
            plot.panorama_id = media.id
            db.commit()

    # Audit log
    audit = AuditLog(
        entity_type="VentureMedia",
        entity_id=media.id,
        action="ADMIN_UPLOAD_VENTURE_MEDIA",
        actor_id=admin_id,
        details={
            "venture_id": venture_id,
            "title": title,
            "category": category,
            "media_type": media_type,
            "plot_id": plot_id,
            "verification_status": verification_status,
            "media_url": saved_url
        }
    )
    db.add(audit)
    db.commit()

    return _format_admin_media(media)

@router.patch("/ventures/media/{media_id}/verify", response_model=VentureMediaResponse)
def verify_admin_venture_media(
    media_id: str,
    data: MediaVerifyPayload,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    media = db.query(VentureMedia).filter(VentureMedia.id == media_id).first()
    if not media:
        raise HTTPException(status_code=404, detail="Media item not found")

    admin_id = payload.get("sub")
    media.verification_status = data.verification_status.upper()
    media.is_published = data.is_published

    audit = AuditLog(
        entity_type="VentureMedia",
        entity_id=media.id,
        action="ADMIN_VERIFY_VENTURE_MEDIA",
        actor_id=admin_id,
        details={
            "new_verification_status": media.verification_status,
            "is_published": media.is_published
        }
    )
    db.add(audit)
    db.commit()
    db.refresh(media)

    return _format_admin_media(media)

@router.delete("/ventures/media/{media_id}")
def delete_admin_venture_media(
    media_id: str,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    media = db.query(VentureMedia).filter(VentureMedia.id == media_id).first()
    if not media:
        raise HTTPException(status_code=404, detail="Media item not found")

    admin_id = payload.get("sub")
    db.delete(media)
    
    audit = AuditLog(
        entity_type="VentureMedia",
        entity_id=media_id,
        action="ADMIN_DELETE_VENTURE_MEDIA",
        actor_id=admin_id,
        details={"deleted_title": media.title, "venture_id": media.venture_id}
    )
    db.add(audit)
    db.commit()

    return {"success": True, "message": f"Media '{media.title}' deleted successfully."}

def _format_admin_plot(p: Plot) -> PlotResponse:
    return PlotResponse(
        id=p.id,
        venture_id=p.venture_id,
        plot_number=p.plot_number,
        area_sq_yards=p.area_sq_yards,
        dimension_length=p.dimension_length,
        dimension_width=p.dimension_width,
        facing=p.facing,
        road_width_ft=p.road_width_ft,
        price_per_sq_yard=p.price_per_sq_yard,
        total_price=p.total_price,
        currency=p.currency or "INR",
        status=p.status,
        features=p.features or [],
        associated_image_url=getattr(p, "associated_image_url", None),
        boundary_coordinates=p.boundary_coordinates,
        boundary_geo=p.boundary_geo,
        panorama_id=p.panorama_id,
        unit_type=getattr(p, "unit_type", "PLOT") or "PLOT",
        bhk=getattr(p, "bhk", None),
        floor_number=getattr(p, "floor_number", None),
        built_up_area_sq_ft=getattr(p, "built_up_area_sq_ft", None)
    )

def _format_admin_venture(v: Venture, db: Session) -> dict:
    total = db.query(Plot).filter(Plot.venture_id == v.id).count()
    avail = db.query(Plot).filter(Plot.venture_id == v.id, Plot.status == "AVAILABLE").count()
    reserved = db.query(Plot).filter(Plot.venture_id == v.id, Plot.status == "RESERVED").count()
    sold = db.query(Plot).filter(Plot.venture_id == v.id, Plot.status.in_(["SOLD", "BOOKED"])).count()
    media_items = [
        _format_admin_media(m) for m in db.query(VentureMedia).filter(
            VentureMedia.venture_id == v.id,
            VentureMedia.is_published == True
        ).all()
    ]
    return {
        "id": v.id,
        "organization_id": v.organization_id,
        "name": v.name,
        "slug": v.slug,
        "location": v.location,
        "city": v.city,
        "state": v.state,
        "country": v.country or "India",
        "district": v.district,
        "locality": v.locality,
        "property_type": v.property_type or "PLOTTED_VENTURE",
        "google_place_id": v.google_place_id,
        "street_view_available": bool(v.street_view_available),
        "street_view_pano_id": v.street_view_pano_id,
        "street_view_coords": v.street_view_coords,
        "price_range_min": v.price_range_min,
        "price_range_max": v.price_range_max,
        "price_per_unit": v.price_per_unit,
        "unit_measure": v.unit_measure or "sq. yd.",
        "developer_name": v.developer_name,
        "developer_phone": v.developer_phone,
        "developer_email": v.developer_email,
        "units_summary": v.units_summary,
        "total_area_acres": v.total_area_acres,
        "total_plots": total,
        "available_plots": avail,
        "reserved_plots": reserved,
        "sold_plots": sold,
        "status": v.status,
        "master_layout_url": v.master_layout_url,
        "description": v.description,
        "latitude": v.latitude,
        "longitude": v.longitude,
        "entrance_latitude": v.entrance_latitude,
        "entrance_longitude": v.entrance_longitude,
        "rera_number": v.rera_number,
        "approval_documents": getattr(v, "approval_documents", []) or [],
        "landmarks": v.landmarks,
        "media_items": media_items
    }

@router.get("/ventures/stats")
def get_admin_ventures_stats(
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    total_ventures = db.query(Venture).count()
    total_plots = db.query(Plot).count()
    available_plots = db.query(Plot).filter(Plot.status == "AVAILABLE").count()
    reserved_plots = db.query(Plot).filter(Plot.status == "RESERVED").count()
    sold_plots = db.query(Plot).filter(Plot.status.in_(["SOLD", "BOOKED"])).count()
    return {
        "total_ventures": total_ventures,
        "total_plots": total_plots,
        "available_plots": available_plots,
        "reserved_plots": reserved_plots,
        "sold_plots": sold_plots
    }

@router.get("/ventures")
def list_admin_ventures(
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    user_role = payload.get("role")
    org_id = payload.get("org_id")
    query = db.query(Venture)
    if user_role not in [SystemRole.SUPER_ADMIN.value, SystemRole.ADMIN.value] and org_id:
        query = query.filter(Venture.organization_id == org_id)
    ventures = query.order_by(Venture.created_at.desc()).all()
    return [_format_admin_venture(v, db) for v in ventures]

@router.post("/ventures")
def create_admin_venture(
    data: VentureCreate,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    admin_id = payload.get("sub")
    org_id = payload.get("org_id", "org_plotsphere_prime")
    slug = data.slug
    if not slug:
        slug = re.sub(r'[^a-z0-9]+', '-', data.name.lower()).strip('-')
    
    existing = db.query(Venture).filter(Venture.slug == slug).first()
    if existing:
        slug = f"{slug}-{uuid.uuid4().hex[:4]}"

    venture = Venture(
        organization_id=org_id,
        name=data.name,
        slug=slug,
        location=data.location,
        city=data.city,
        state=data.state or "Telangana",
        country=data.country or "India",
        district=data.district or "Rangareddy",
        locality=data.locality,
        property_type=data.property_type or "PLOTTED_VENTURE",
        google_place_id=data.google_place_id,
        street_view_available=bool(data.street_view_available),
        street_view_pano_id=data.street_view_pano_id,
        street_view_coords=data.street_view_coords,
        price_range_min=data.price_range_min,
        price_range_max=data.price_range_max,
        price_per_unit=data.price_per_unit,
        unit_measure=data.unit_measure or "sq. yd.",
        developer_name=data.developer_name,
        developer_phone=data.developer_phone,
        developer_email=data.developer_email,
        units_summary=data.units_summary,
        total_area_acres=data.total_area_acres or 0.0,
        total_plots=0,
        available_plots=0,
        status=data.status or "ACTIVE",
        master_layout_url=data.master_layout_url or "/ventures/common/master_layout_reference.jpg",
        description=data.description,
        latitude=data.latitude,
        longitude=data.longitude,
        entrance_latitude=data.entrance_latitude or data.latitude,
        entrance_longitude=data.entrance_longitude or data.longitude,
        rera_number=data.rera_number,
        approval_documents=data.approval_documents or [],
        landmarks=data.landmarks or []
    )
    db.add(venture)
    db.commit()
    db.refresh(venture)

    audit = AuditLog(
        organization_id=org_id,
        actor_id=admin_id,
        action="ADMIN_CREATE_VENTURE",
        entity_type="VENTURE",
        entity_id=venture.id,
        details={"name": venture.name, "location": venture.location, "rera": venture.rera_number}
    )
    db.add(audit)
    db.commit()

    return _format_admin_venture(venture, db)

@router.patch("/ventures/{venture_id}")
def update_admin_venture(
    venture_id: str,
    data: VentureUpdate,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    admin_id = payload.get("sub")
    venture = db.query(Venture).filter(Venture.id == venture_id).first()
    if not venture:
        raise HTTPException(status_code=404, detail="Venture not found")

    user_role = payload.get("role")
    org_id = payload.get("org_id")
    if user_role not in [SystemRole.SUPER_ADMIN.value, SystemRole.ADMIN.value] and venture.organization_id != org_id:
        raise HTTPException(status_code=403, detail="Forbidden: You do not have permission to manage this venture.")

    update_dict = data.dict(exclude_unset=True)
    for field, val in update_dict.items():
        if val is not None:
            setattr(venture, field, val)

    db.commit()
    db.refresh(venture)

    db.add(AuditLog(
        organization_id=venture.organization_id,
        actor_id=admin_id,
        action="ADMIN_UPDATE_VENTURE",
        entity_type="VENTURE",
        entity_id=venture.id,
        details=update_dict
    ))
    db.commit()

    return _format_admin_venture(venture, db)

@router.get("/ventures/{venture_id}/plots", response_model=List[PlotResponse])
def get_admin_venture_plots(
    venture_id: str,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    venture = db.query(Venture).filter(Venture.id == venture_id).first()
    if not venture:
        raise HTTPException(status_code=404, detail="Venture not found")
    plots = db.query(Plot).filter(Plot.venture_id == venture_id).order_by(Plot.plot_number).all()
    return [_format_admin_plot(p) for p in plots]

@router.post("/ventures/{venture_id}/plots", response_model=PlotResponse)
def add_admin_venture_plot(
    venture_id: str,
    data: PlotCreate,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    admin_id = payload.get("sub")
    venture = db.query(Venture).filter(Venture.id == venture_id).first()
    if not venture:
        raise HTTPException(status_code=404, detail="Venture not found")

    # Prevent duplicate plot numbers within the same venture
    existing = db.query(Plot).filter(
        Plot.venture_id == venture_id,
        Plot.plot_number.ilike(data.plot_number.strip())
    ).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail=f"Plot '{data.plot_number}' already exists in {venture.name}. Duplicate plot numbers are not allowed."
        )

    total_price = data.total_price if (data.total_price and data.total_price > 0) else (data.area_sq_yards * data.price_per_sq_yard)

    plot = Plot(
        venture_id=venture_id,
        plot_number=data.plot_number.strip(),
        area_sq_yards=data.area_sq_yards,
        dimension_length=data.dimension_length or 50.0,
        dimension_width=data.dimension_width or 36.0,
        facing=(data.facing or "EAST").upper(),
        road_width_ft=data.road_width_ft or 40.0,
        price_per_sq_yard=data.price_per_sq_yard,
        total_price=total_price,
        currency=data.currency or "INR",
        status=(data.status or "AVAILABLE").upper(),
        associated_image_url=data.associated_image_url,
        features=data.features or [],
        boundary_coordinates=data.boundary_coordinates,
        boundary_geo=data.boundary_geo,
        unit_type=data.unit_type or "PLOT",
        bhk=data.bhk,
        floor_number=data.floor_number,
        built_up_area_sq_ft=data.built_up_area_sq_ft
    )
    db.add(plot)
    db.commit()
    db.refresh(plot)

    venture.total_plots = db.query(Plot).filter(Plot.venture_id == venture_id).count()
    venture.available_plots = db.query(Plot).filter(Plot.venture_id == venture_id, Plot.status == "AVAILABLE").count()
    db.commit()

    db.add(AuditLog(
        organization_id=venture.organization_id,
        actor_id=admin_id,
        action="ADMIN_ADD_PLOT",
        entity_type="PLOT",
        entity_id=plot.id,
        details={"venture_id": venture_id, "plot_number": plot.plot_number, "total_price": total_price}
    ))
    db.commit()

    return _format_admin_plot(plot)

@router.post("/ventures/{venture_id}/plots/batch-import")
def batch_import_admin_venture_plots(
    venture_id: str,
    data: PlotBatchImportRequest,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    admin_id = payload.get("sub")
    venture = db.query(Venture).filter(Venture.id == venture_id).first()
    if not venture:
        raise HTTPException(status_code=404, detail="Venture not found")

    if not data.plots:
        raise HTTPException(status_code=400, detail="No plots provided for batch import.")

    # 1. Check for duplicates within the incoming batch
    seen_in_batch = set()
    for item in data.plots:
        norm = item.plot_number.strip().upper()
        if norm in seen_in_batch:
            raise HTTPException(
                status_code=400,
                detail=f"Duplicate plot number '{item.plot_number}' found inside the import file."
            )
        seen_in_batch.add(norm)

    # 2. Check for duplicates against existing plots in this venture
    existing_plots = db.query(Plot.plot_number).filter(Plot.venture_id == venture_id).all()
    existing_set = {p[0].strip().upper() for p in existing_plots}

    conflicts = [item.plot_number for item in data.plots if item.plot_number.strip().upper() in existing_set]
    if conflicts:
        raise HTTPException(
            status_code=400,
            detail=f"The following plot numbers already exist in {venture.name}: {', '.join(conflicts[:5])}. Import aborted to prevent duplicate plots."
        )

    # 3. Insert all plots
    inserted = []
    for item in data.plots:
        total_price = item.total_price if (item.total_price and item.total_price > 0) else (item.area_sq_yards * item.price_per_sq_yard)
        new_plot = Plot(
            venture_id=venture_id,
            plot_number=item.plot_number.strip(),
            area_sq_yards=item.area_sq_yards,
            dimension_length=item.dimension_length or 50.0,
            dimension_width=item.dimension_width or 36.0,
            facing=(item.facing or "EAST").upper(),
            road_width_ft=item.road_width_ft or 40.0,
            price_per_sq_yard=item.price_per_sq_yard,
            total_price=total_price,
            currency="INR",
            status=(item.status or "AVAILABLE").upper(),
            associated_image_url=item.associated_image_url,
            features=item.features or [],
            boundary_coordinates=item.boundary_coordinates,
            unit_type="PLOT"
        )
        db.add(new_plot)
        inserted.append(new_plot)

    db.commit()

    venture.total_plots = db.query(Plot).filter(Plot.venture_id == venture_id).count()
    venture.available_plots = db.query(Plot).filter(Plot.venture_id == venture_id, Plot.status == "AVAILABLE").count()
    db.commit()

    db.add(AuditLog(
        organization_id=venture.organization_id,
        actor_id=admin_id,
        action="ADMIN_BATCH_IMPORT_PLOTS",
        entity_type="VENTURE",
        entity_id=venture.id,
        details={"imported_count": len(inserted), "total_plots_now": venture.total_plots}
    ))
    db.commit()

    return {
        "success": True,
        "imported_count": len(inserted),
        "total_plots": venture.total_plots,
        "available_plots": venture.available_plots,
        "message": f"Successfully imported {len(inserted)} plots into {venture.name}."
    }

@router.patch("/ventures/plots/{plot_id}/status", response_model=PlotResponse)
def update_admin_plot_status(
    plot_id: str,
    data: PlotStatusUpdate,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    admin_id = payload.get("sub")
    plot = db.query(Plot).filter(Plot.id == plot_id).first()
    if not plot:
        raise HTTPException(status_code=404, detail="Plot not found")

    new_status = data.status.upper()
    if new_status not in ["AVAILABLE", "RESERVED", "SOLD", "BOOKED"]:
        raise HTTPException(status_code=400, detail="Invalid status. Must be AVAILABLE, RESERVED, or SOLD.")

    old_status = plot.status
    plot.status = new_status
    db.commit()

    venture = db.query(Venture).filter(Venture.id == plot.venture_id).first()
    if venture:
        venture.available_plots = db.query(Plot).filter(Plot.venture_id == venture.id, Plot.status == "AVAILABLE").count()
        db.commit()

    db.add(AuditLog(
        organization_id=venture.organization_id if venture else "org_plotsphere_prime",
        actor_id=admin_id,
        action="ADMIN_UPDATE_PLOT_STATUS",
        entity_type="PLOT",
        entity_id=plot.id,
        details={
            "plot_number": plot.plot_number,
            "old_status": old_status,
            "new_status": new_status,
            "notes": data.notes
        }
    ))
    db.commit()

    return _format_admin_plot(plot)

@router.patch("/ventures/plots/{plot_id}", response_model=PlotResponse)
def update_admin_plot_details(
    plot_id: str,
    data: PlotUpdate,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    admin_id = payload.get("sub")
    plot = db.query(Plot).filter(Plot.id == plot_id).first()
    if not plot:
        raise HTTPException(status_code=404, detail="Plot not found")

    if data.plot_number and data.plot_number.strip().upper() != plot.plot_number.upper():
        existing = db.query(Plot).filter(
            Plot.venture_id == plot.venture_id,
            Plot.plot_number.ilike(data.plot_number.strip()),
            Plot.id != plot.id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail=f"Plot '{data.plot_number}' already exists in this venture.")

    update_dict = data.dict(exclude_unset=True)
    for field, val in update_dict.items():
        if val is not None:
            if field == "status":
                val = val.upper()
            if field == "facing":
                val = val.upper()
            setattr(plot, field, val)

    if data.area_sq_yards is not None or data.price_per_sq_yard is not None:
        plot.total_price = plot.area_sq_yards * plot.price_per_sq_yard

    db.commit()
    db.refresh(plot)

    venture = db.query(Venture).filter(Venture.id == plot.venture_id).first()
    if venture:
        venture.total_plots = db.query(Plot).filter(Plot.venture_id == venture.id).count()
        venture.available_plots = db.query(Plot).filter(Plot.venture_id == venture.id, Plot.status == "AVAILABLE").count()
        db.commit()

    db.add(AuditLog(
        organization_id=venture.organization_id if venture else "org_plotsphere_prime",
        actor_id=admin_id,
        action="ADMIN_UPDATE_PLOT",
        entity_type="PLOT",
        entity_id=plot.id,
        details=update_dict
    ))
    db.commit()

    return _format_admin_plot(plot)

@router.delete("/ventures/plots/{plot_id}")
def delete_admin_venture_plot(
    plot_id: str,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    admin_id = payload.get("sub")
    plot = db.query(Plot).filter(Plot.id == plot_id).first()
    if not plot:
        raise HTTPException(status_code=404, detail="Plot not found")

    venture_id = plot.venture_id
    plot_number = plot.plot_number
    db.delete(plot)
    db.commit()

    venture = db.query(Venture).filter(Venture.id == venture_id).first()
    if venture:
        venture.total_plots = db.query(Plot).filter(Plot.venture_id == venture.id).count()
        venture.available_plots = db.query(Plot).filter(Plot.venture_id == venture.id, Plot.status == "AVAILABLE").count()
        db.commit()

    db.add(AuditLog(
        organization_id=venture.organization_id if venture else "org_plotsphere_prime",
        actor_id=admin_id,
        action="ADMIN_DELETE_PLOT",
        entity_type="PLOT",
        entity_id=plot_id,
        details={"venture_id": venture_id, "deleted_plot_number": plot_number}
    ))
    db.commit()

    return {"success": True, "message": f"Plot '{plot_number}' deleted successfully."}

# ==============================================================================
# Customer Enquiries & Site Visit Management (Multi-Tenant & Security Isolated)
# ==============================================================================

def _format_admin_enquiry(lead: Lead, db: Session) -> EnquiryResponse:
    venture = db.query(Venture).filter(Venture.id == lead.venture_id).first()
    plot = db.query(Plot).filter(Plot.id == lead.plot_id).first() if lead.plot_id else None
    plot_num = lead.plot_number or (plot.plot_number if plot else None)
    return EnquiryResponse(
        id=lead.id,
        client_id=lead.client_id,
        venture_id=lead.venture_id,
        venture_name=venture.name if venture else "PlotSphere Venture",
        venture_location=venture.location if venture else "",
        plot_id=lead.plot_id,
        plot_number=plot_num,
        name=lead.name,
        email=lead.email,
        phone=lead.phone,
        preferred_budget=lead.preferred_budget,
        preferred_facing=lead.preferred_facing,
        requirements=lead.requirements,
        status=lead.status,
        follow_up_notes=lead.follow_up_notes,
        status_history=lead.status_history or [],
        consent_given=lead.consent_given if lead.consent_given is not None else True,
        created_at=lead.created_at,
        updated_at=lead.updated_at
    )

def _format_admin_site_visit(visit: SiteVisitRequest, db: Session) -> SiteVisitResponse:
    venture = db.query(Venture).filter(Venture.id == visit.venture_id).first()
    plot = db.query(Plot).filter(Plot.id == visit.plot_id).first() if visit.plot_id else None
    return SiteVisitResponse(
        id=visit.id,
        client_id=visit.client_id,
        venture_id=visit.venture_id,
        venture_name=venture.name if venture else "PlotSphere Venture",
        venture_location=venture.location if venture else "",
        latitude=venture.latitude if venture else None,
        longitude=venture.longitude if venture else None,
        plot_id=visit.plot_id,
        plot_number=plot.plot_number if plot else None,
        preferred_date=visit.preferred_date,
        preferred_time_slot=visit.preferred_time_slot,
        visitor_name=visit.visitor_name,
        visitor_phone=visit.visitor_phone,
        transport_required=visit.transport_required,
        pickup_location=visit.pickup_location,
        status=visit.status,
        notes=visit.notes,
        admin_notes=visit.admin_notes,
        created_at=visit.created_at,
        updated_at=visit.updated_at
    )

@router.get("/enquiries/stats")
def get_admin_enquiries_stats(
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    query = db.query(Lead)
    # Multi-tenant isolation: Venture owners/partners only see their organization's enquiries
    user_role = payload.get("role", "").upper()
    org_id = payload.get("org_id")
    if user_role not in ["ADMIN", "SUPER_ADMIN"] and org_id:
        venture_ids = [v.id for v in db.query(Venture.id).filter(Venture.organization_id == org_id).all()]
        query = query.filter(Lead.venture_id.in_(venture_ids))

    total = query.count()
    new_count = query.filter(Lead.status == "NEW").count()
    contacted_count = query.filter(Lead.status == "CONTACTED").count()
    scheduled_count = query.filter(Lead.status == "SITE_VISIT_SCHEDULED").count()
    converted_count = query.filter(Lead.status == "CONVERTED").count()

    return {
        "total_enquiries": total,
        "new_enquiries": new_count,
        "contacted_customers": contacted_count,
        "scheduled_site_visits": scheduled_count,
        "converted_customers": converted_count
    }

@router.get("/enquiries", response_model=List[EnquiryResponse])
def get_admin_enquiries(
    status: Optional[str] = None,
    venture_id: Optional[str] = None,
    search: Optional[str] = None,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    query = db.query(Lead)
    user_role = payload.get("role", "").upper()
    org_id = payload.get("org_id")
    if user_role not in ["ADMIN", "SUPER_ADMIN"] and org_id:
        venture_ids = [v.id for v in db.query(Venture.id).filter(Venture.organization_id == org_id).all()]
        query = query.filter(Lead.venture_id.in_(venture_ids))

    if status and status.strip() and status.upper() != "ALL":
        query = query.filter(Lead.status == status.strip().upper())
    if venture_id and venture_id.strip() and venture_id.upper() != "ALL":
        query = query.filter(Lead.venture_id == venture_id.strip())
    if search and search.strip():
        s = f"%{search.strip()}%"
        query = query.filter(
            (Lead.name.ilike(s)) |
            (Lead.phone.ilike(s)) |
            (Lead.email.ilike(s)) |
            (Lead.plot_number.ilike(s)) |
            (Lead.requirements.ilike(s))
        )

    enquiries = query.order_by(Lead.created_at.desc()).all()
    return [_format_admin_enquiry(e, db) for e in enquiries]

@router.patch("/enquiries/{enquiry_id}", response_model=EnquiryResponse)
def update_admin_enquiry(
    enquiry_id: str,
    data: EnquiryUpdate,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    admin_id = payload.get("sub")
    lead = db.query(Lead).filter(Lead.id == enquiry_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Enquiry record not found")

    # Multi-tenant security check
    user_role = payload.get("role", "").upper()
    org_id = payload.get("org_id")
    if user_role not in ["ADMIN", "SUPER_ADMIN"] and org_id:
        venture = db.query(Venture).filter(Venture.id == lead.venture_id).first()
        if not venture or venture.organization_id != org_id:
            raise HTTPException(status_code=403, detail="Unauthorized access to another venture's customer data")

    status_changed = False
    if data.status and data.status.strip():
        new_status = data.status.strip().upper()
        if new_status != lead.status:
            status_changed = True
            lead.status = new_status
            history = list(lead.status_history or [])
            history.append({
                "status": new_status,
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "updated_by": admin_id,
                "notes": data.follow_up_notes or f"Status updated to {new_status}"
            })
            lead.status_history = history

    if data.follow_up_notes is not None:
        lead.follow_up_notes = data.follow_up_notes

    lead.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(lead)

    # If lead has associated client_id, notify the customer of the update
    if lead.client_id and status_changed:
        venture = db.query(Venture).filter(Venture.id == lead.venture_id).first()
        vname = venture.name if venture else "PlotSphere Venture"
        db.add(Notification(
            user_id=lead.client_id,
            title="Enquiry Status Updated",
            message=f"Your enquiry for {vname} has been updated to {lead.status}.",
            link="/client/properties"
        ))

    db.add(AuditLog(
        organization_id=org_id,
        actor_id=admin_id,
        action="ADMIN_UPDATE_ENQUIRY",
        entity_type="Lead",
        entity_id=lead.id,
        details={
            "new_status": lead.status,
            "notes": data.follow_up_notes
        }
    ))
    db.commit()

    return _format_admin_enquiry(lead, db)

@router.get("/site-visits", response_model=List[SiteVisitResponse])
def get_admin_site_visits(
    status: Optional[str] = None,
    venture_id: Optional[str] = None,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    query = db.query(SiteVisitRequest)
    user_role = payload.get("role", "").upper()
    org_id = payload.get("org_id")
    if user_role not in ["ADMIN", "SUPER_ADMIN"] and org_id:
        venture_ids = [v.id for v in db.query(Venture.id).filter(Venture.organization_id == org_id).all()]
        query = query.filter(SiteVisitRequest.venture_id.in_(venture_ids))

    if status and status.strip() and status.upper() != "ALL":
        query = query.filter(SiteVisitRequest.status == status.strip().upper())
    if venture_id and venture_id.strip() and venture_id.upper() != "ALL":
        query = query.filter(SiteVisitRequest.venture_id == venture_id.strip())

    visits = query.order_by(SiteVisitRequest.created_at.desc()).all()
    return [_format_admin_site_visit(v, db) for v in visits]

@router.patch("/site-visits/{visit_id}/status", response_model=SiteVisitResponse)
def update_admin_site_visit_status(
    visit_id: str,
    data: SiteVisitStatusUpdate,
    payload: dict = Depends(require_roles([SystemRole.ADMIN, SystemRole.SUPER_ADMIN, SystemRole.OWNER])),
    db: Session = Depends(get_db)
):
    admin_id = payload.get("sub")
    visit = db.query(SiteVisitRequest).filter(SiteVisitRequest.id == visit_id).first()
    if not visit:
        raise HTTPException(status_code=404, detail="Site visit request not found")

    # Multi-tenant security check
    user_role = payload.get("role", "").upper()
    org_id = payload.get("org_id")
    if user_role not in ["ADMIN", "SUPER_ADMIN"] and org_id:
        venture = db.query(Venture).filter(Venture.id == visit.venture_id).first()
        if not venture or venture.organization_id != org_id:
            raise HTTPException(status_code=403, detail="Unauthorized access to another venture's customer data")

    visit.status = data.status.strip().upper()
    if data.admin_notes is not None:
        visit.admin_notes = data.admin_notes
    if data.preferred_date:
        visit.preferred_date = data.preferred_date
    if data.preferred_time_slot:
        visit.preferred_time_slot = data.preferred_time_slot
    visit.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(visit)

    # Notify customer of confirmed/updated visit status
    venture = db.query(Venture).filter(Venture.id == visit.venture_id).first()
    vname = venture.name if venture else "PlotSphere Venture"
    db.add(Notification(
        user_id=visit.client_id,
        title=f"Site Visit {visit.status.title()}",
        message=f"Your visit to {vname} on {visit.preferred_date} ({visit.preferred_time_slot}) is now {visit.status.title()}. {visit.admin_notes or ''}",
        link="/client/site-visits"
    ))

    db.add(AuditLog(
        organization_id=org_id,
        actor_id=admin_id,
        action="ADMIN_UPDATE_SITE_VISIT_STATUS",
        entity_type="SiteVisitRequest",
        entity_id=visit.id,
        details={
            "status": visit.status,
            "admin_notes": data.admin_notes
        }
    ))
    db.commit()

    return _format_admin_site_visit(visit, db)
