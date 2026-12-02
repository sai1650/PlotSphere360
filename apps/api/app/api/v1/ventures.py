import uuid
from typing import List, Optional
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import update
from app.db.session import get_db
from app.models.entities import Venture, Plot, Booking, AuditLog, Organization, VentureMedia, SiteVisitRequest, Lead, Notification, User
from app.schemas.ventures import (
    VentureCreate, VentureResponse, PlotCreate, PlotUpdate, PlotResponse, BookingCreate,
    VentureMediaResponse, SiteVisitCreate, SiteVisitResponse, SiteVisitStatusUpdate,
    EnquiryCreate, EnquiryUpdate, EnquiryResponse
)
from app.core.permissions import get_current_user_payload

router = APIRouter(prefix="/ventures", tags=["Ventures & Plots"])

TELANGANA_DISTRICTS = [
    {"name": "Adilabad", "headquarters": "Adilabad", "popular_localities": ["Adilabad Town", "Mavala", "Dasnapur"]},
    {"name": "Bhadradri Kothagudem", "headquarters": "Kothagudem", "popular_localities": ["Kothagudem Town", "Palwancha", "Bhadrachalam", "Yellandu", "Manuguru"]},
    {"name": "Hanumakonda", "headquarters": "Hanumakonda", "popular_localities": ["Subedari", "Kazipet", "Hanamkonda Chowrastha", "Waddepally"]},
    {"name": "Hyderabad", "headquarters": "Hyderabad", "popular_localities": ["Banjara Hills", "Jubilee Hills", "Gachibowli", "Kondapur", "Madhapur", "Somajiguda", "Begumpet"]},
    {"name": "Jagtial", "headquarters": "Jagtial", "popular_localities": ["Jagtial Town", "Korutla", "Metpally", "Dharmapuri"]},
    {"name": "Jangaon", "headquarters": "Jangaon", "popular_localities": ["Jangaon Town", "Station Ghanpur", "Palakurthi"]},
    {"name": "Jayashankar Bhupalpally", "headquarters": "Bhupalpally", "popular_localities": ["Bhupalpally", "Chelpur", "Mogullapally"]},
    {"name": "Jogulamba Gadwal", "headquarters": "Gadwal", "popular_localities": ["Gadwal Town", "Alampur", "Ieeja"]},
    {"name": "Kamareddy", "headquarters": "Kamareddy", "popular_localities": ["Kamareddy Town", "Banswada", "Yellareddy"]},
    {"name": "Karimnagar", "headquarters": "Karimnagar", "popular_localities": ["Collectorate Road", "Mukarampura", "Kothapally", "Alugunoor", "Manakondur"]},
    {"name": "Khammam", "headquarters": "Khammam", "popular_localities": ["Wyra Road", "Rotary Nagar", "Mamata Hospital Road", "Khanapuram", "Mustafa Nagar", "Khammam Bypass"]},
    {"name": "Kumuram Bheem Asifabad", "headquarters": "Asifabad", "popular_localities": ["Asifabad", "Kagaznagar", "Rebbena"]},
    {"name": "Mahabubabad", "headquarters": "Mahabubabad", "popular_localities": ["Mahabubabad Town", "Thorrur", "Kesamudram", "Maripeda"]},
    {"name": "Mahabubnagar", "headquarters": "Mahabubnagar", "popular_localities": ["Boyapally Gate", "Raichur Road", "Bhoothpur", "Jadcherla", "One Town"]},
    {"name": "Mancherial", "headquarters": "Mancherial", "popular_localities": ["Mancherial Town", "Bellampalli", "Mandamarri", "Chennur"]},
    {"name": "Medak", "headquarters": "Medak", "popular_localities": ["Medak Town", "Haveli Ghanpur", "Ramayampet", "Narsapur"]},
    {"name": "Medchal-Malkajgiri", "headquarters": "Shamirpet", "popular_localities": ["Miyapur", "Kompally", "Bachupally", "Alwal", "Malkajgiri", "Medchal", "Ghatkesar"]},
    {"name": "Mulugu", "headquarters": "Mulugu", "popular_localities": ["Mulugu Town", "Pasra", "Venkatapur", "Govindaraopet"]},
    {"name": "Nagarkurnool", "headquarters": "Nagarkurnool", "popular_localities": ["Nagarkurnool Town", "Achampet", "Kalwakurthy", "Kollapur"]},
    {"name": "Nalgonda", "headquarters": "Nalgonda", "popular_localities": ["Clock Tower Center", "Hyderabad Road", "Miryalaguda", "Devarakonda", "Nakrekal"]},
    {"name": "Narayanpet", "headquarters": "Narayanpet", "popular_localities": ["Narayanpet Town", "Makthal", "Kosgi"]},
    {"name": "Nirmal", "headquarters": "Nirmal", "popular_localities": ["Nirmal Town", "Bhainsa", "Khanapur"]},
    {"name": "Nizamabad", "headquarters": "Nizamabad", "popular_localities": ["Khaleelwadi", "Bodhan", "Armoor", "Dichpally", "Subhash Nagar"]},
    {"name": "Peddapalli", "headquarters": "Peddapalli", "popular_localities": ["Peddapalli Town", "Ramagundam", "Godavarikhani", "Sultanabad"]},
    {"name": "Rajanna Sircilla", "headquarters": "Sircilla", "popular_localities": ["Sircilla Town", "Vemulawada", "Thangallapally"]},
    {"name": "Rangareddy", "headquarters": "Shamshabad", "popular_localities": ["Gachibowli", "Kondapur", "Mokila", "Shankarpally", "Kokapet", "Shamshabad", "Rajendranagar", "Tellapur", "Adibatla"]},
    {"name": "Sangareddy", "headquarters": "Sangareddy", "popular_localities": ["Patancheru", "Beeramguda", "Ameenpur", "Kandi", "Sadasivpet", "Sangareddy Town"]},
    {"name": "Siddipet", "headquarters": "Siddipet", "popular_localities": ["Siddipet Town", "Gajwel", "Dubbak", "Husnabad"]},
    {"name": "Suryapet", "headquarters": "Suryapet", "popular_localities": ["Suryapet Town", "Kodad", "Huzurnagar", "Chivvemla"]},
    {"name": "Vikarabad", "headquarters": "Vikarabad", "popular_localities": ["Vikarabad Town", "Tandur", "Pargi", "Chevella Road"]},
    {"name": "Wanaparthy", "headquarters": "Wanaparthy", "popular_localities": ["Wanaparthy Town", "Pebbair", "Kothakota", "Gopalpeta"]},
    {"name": "Warangal", "headquarters": "Warangal", "popular_localities": ["Warangal Fort Road", "Narsampet", "Mamnoor", "Geesugonda", "Wardhannapet"]},
    {"name": "Yadadri Bhuvanagiri", "headquarters": "Bhuvanagiri", "popular_localities": ["Bhuvanagiri Town", "Yadagirigutta", "Choutuppal", "Bibinagar", "Pochampally"]}
]

def _format_media(m: VentureMedia) -> VentureMediaResponse:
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

def _format_site_visit(visit: SiteVisitRequest, db: Session) -> SiteVisitResponse:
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

def _format_enquiry(lead: Lead, db: Session) -> EnquiryResponse:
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

def _format_venture(v: Venture, db: Session) -> VentureResponse:
    total = db.query(Plot).filter(Plot.venture_id == v.id).count()
    avail = db.query(Plot).filter(Plot.venture_id == v.id, Plot.status == "AVAILABLE").count()
    media_items = [
        _format_media(m) for m in db.query(VentureMedia).filter(
            VentureMedia.venture_id == v.id,
            VentureMedia.is_published == True
        ).all()
    ]
    return VentureResponse(
        id=v.id,
        organization_id=v.organization_id,
        name=v.name,
        slug=v.slug,
        location=v.location,
        city=v.city,
        state=v.state,
        country=v.country or "India",
        district=v.district,
        locality=v.locality,
        property_type=v.property_type or "PLOTTED_VENTURE",
        google_place_id=v.google_place_id,
        street_view_available=bool(v.street_view_available),
        street_view_pano_id=v.street_view_pano_id,
        street_view_coords=v.street_view_coords,
        price_range_min=v.price_range_min,
        price_range_max=v.price_range_max,
        price_per_unit=v.price_per_unit,
        unit_measure=v.unit_measure or "sq. yd.",
        developer_name=v.developer_name,
        developer_phone=v.developer_phone,
        developer_email=v.developer_email,
        units_summary=v.units_summary,
        total_area_acres=v.total_area_acres,
        total_plots=total or v.total_plots or 0,
        available_plots=avail or v.available_plots or 0,
        status=v.status,
        master_layout_url=v.master_layout_url,
        description=v.description,
        latitude=v.latitude,
        longitude=v.longitude,
        entrance_latitude=v.entrance_latitude,
        entrance_longitude=v.entrance_longitude,
        rera_number=v.rera_number,
        approval_documents=getattr(v, "approval_documents", []) or [],
        landmarks=v.landmarks,
        media_items=media_items
    )

@router.get("/telangana/districts")
def get_telangana_districts(db: Session = Depends(get_db)):
    results = []
    for d in TELANGANA_DISTRICTS:
        count = db.query(Venture).filter(Venture.district.ilike(f"%{d['name']}%")).count()
        results.append({
            "name": d["name"],
            "headquarters": d["headquarters"],
            "popular_localities": d["popular_localities"],
            "verified_properties_count": count
        })
    return results

@router.get("/{venture_id}/streetview")
def get_venture_streetview(venture_id: str, db: Session = Depends(get_db)):
    v = db.query(Venture).filter(Venture.id == venture_id).first()
    if not v:
        raise HTTPException(status_code=404, detail="Venture not found")
    
    return {
        "venture_id": v.id,
        "name": v.name,
        "street_view_available": bool(v.street_view_available),
        "google_place_id": v.google_place_id,
        "latitude": v.latitude,
        "longitude": v.longitude,
        "pano_id": v.street_view_pano_id,
        "heading": 180,
        "pitch": 0,
        "street_view_coords": v.street_view_coords or {
            "lat": v.latitude,
            "lng": v.longitude,
            "heading": 180,
            "pitch": 0
        }
    }

@router.get("", response_model=List[VentureResponse])
def list_ventures(
    district: Optional[str] = None,
    locality: Optional[str] = None,
    property_type: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Venture)
    if district and district.strip() and district.upper() != "ALL":
        query = query.filter(Venture.district.ilike(f"%{district.strip()}%"))
    if locality and locality.strip() and locality.upper() != "ALL":
        query = query.filter(Venture.locality.ilike(f"%{locality.strip()}%"))
    if property_type and property_type.strip() and property_type.upper() != "ALL":
        pt = property_type.strip().upper()
        if pt in ("RESIDENTIAL_PLOT", "PLOTTED_VENTURE"):
            query = query.filter(Venture.property_type.in_(["PLOTTED_VENTURE", "RESIDENTIAL_PLOT"]))
        elif pt in ("FLAT", "APARTMENT", "APARTMENT_FLAT"):
            query = query.filter(Venture.property_type.in_(["APARTMENT_FLAT", "FLAT", "APARTMENT"]))
        elif pt in ("VILLA", "VILLA_COMMUNITY"):
            query = query.filter(Venture.property_type.in_(["VILLA_COMMUNITY", "VILLA"]))
        elif pt in ("INDEPENDENT_HOUSE", "HOUSE"):
            query = query.filter(Venture.property_type.in_(["INDEPENDENT_HOUSE", "HOUSE"]))
        else:
            query = query.filter(Venture.property_type == pt)
    if search and search.strip():
        s = f"%{search.strip()}%"
        query = query.filter(
            (Venture.name.ilike(s)) |
            (Venture.location.ilike(s)) |
            (Venture.city.ilike(s)) |
            (Venture.rera_number.ilike(s))
        )
    ventures = query.all()
    return [_format_venture(v, db) for v in ventures]

@router.get("/{venture_id}", response_model=VentureResponse)
def get_venture(venture_id: str, db: Session = Depends(get_db)):
    v = db.query(Venture).filter(Venture.id == venture_id).first()
    if not v:
        raise HTTPException(status_code=404, detail="Venture not found")
    return _format_venture(v, db)

@router.get("/{venture_id}/media", response_model=List[VentureMediaResponse])
def get_venture_media(venture_id: str, db: Session = Depends(get_db)):
    media = db.query(VentureMedia).filter(
        VentureMedia.venture_id == venture_id,
        VentureMedia.is_published == True
    ).all()
    return [_format_media(m) for m in media]

@router.get("/site-visits/my-visits", response_model=List[SiteVisitResponse])
def get_my_site_visits(
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    user_id = payload.get("sub", "usr_client")
    visits = db.query(SiteVisitRequest).filter(
        (SiteVisitRequest.client_id == user_id) | (SiteVisitRequest.client_id == "usr_client")
    ).order_by(SiteVisitRequest.created_at.desc()).all()
    return [_format_site_visit(v, db) for v in visits]

@router.post("/enquiries", response_model=EnquiryResponse)
def submit_enquiry(
    data: EnquiryCreate,
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    user_id = payload.get("sub")
    venture = db.query(Venture).filter(Venture.id == data.venture_id).first()
    if not venture:
        raise HTTPException(status_code=404, detail="Venture not found")

    # Prevent accidental duplicate submissions within 5 minutes
    cutoff = datetime.now(timezone.utc) - timedelta(minutes=5)
    existing = db.query(Lead).filter(
        Lead.venture_id == data.venture_id,
        (Lead.phone == data.phone) | (Lead.email == data.email),
        Lead.created_at >= cutoff
    ).first()

    if existing:
        return _format_enquiry(existing, db)

    # Plot number resolution
    plot_num = data.plot_number
    if data.plot_id and not plot_num:
        p = db.query(Plot).filter(Plot.id == data.plot_id).first()
        if p:
            plot_num = p.plot_number

    lead = Lead(
        id=f"enq_{uuid.uuid4().hex[:12]}",
        client_id=user_id,
        venture_id=data.venture_id,
        plot_id=data.plot_id,
        plot_number=plot_num,
        name=data.name,
        email=data.email,
        phone=data.phone,
        preferred_budget=data.preferred_budget,
        preferred_facing=data.preferred_facing,
        requirements=data.requirements,
        status="NEW",
        consent_given=data.consent_given,
        status_history=[{
            "status": "NEW",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "notes": "Customer enquiry registered via PlotSphere portal"
        }]
    )
    db.add(lead)
    db.commit()
    db.refresh(lead)

    # Notify platform admins and venture owners immediately
    admins = db.query(User).filter(User.system_role.in_(["ADMIN", "SUPER_ADMIN", "OWNER"])).all()
    for admin_user in admins:
        db.add(Notification(
            user_id=admin_user.id,
            title="New Customer Enquiry",
            message=f"New enquiry from {data.name} for {venture.name} ({plot_num or 'Entire Venture'}). Contact: {data.phone}",
            link="/admin/enquiries"
        ))

    # Audit log
    db.add(AuditLog(
        organization_id=venture.organization_id,
        actor_id=user_id or "ANONYMOUS_CLIENT",
        action="CUSTOMER_ENQUIRY_SUBMITTED",
        entity_type="Lead",
        entity_id=lead.id,
        details={
            "venture_id": data.venture_id,
            "plot_number": plot_num,
            "customer_name": data.name,
            "phone": data.phone,
            "preferred_budget": data.preferred_budget
        }
    ))
    db.commit()

    return _format_enquiry(lead, db)

@router.post("/{venture_id}/site-visits", response_model=SiteVisitResponse)
def schedule_site_visit(
    venture_id: str,
    data: SiteVisitCreate,
    payload: dict = Depends(get_current_user_payload),
    db: Session = Depends(get_db)
):
    user_id = payload.get("sub", "usr_client")
    venture = db.query(Venture).filter(Venture.id == venture_id).first()
    if not venture:
        raise HTTPException(status_code=404, detail="Venture not found")

    visit = SiteVisitRequest(
        client_id=user_id,
        venture_id=venture_id,
        plot_id=data.plot_id,
        preferred_date=data.preferred_date,
        preferred_time_slot=data.preferred_time_slot,
        visitor_name=data.visitor_name,
        visitor_phone=data.visitor_phone,
        transport_required=data.transport_required,
        pickup_location=data.pickup_location,
        status="SCHEDULED",
        notes=data.notes
    )
    db.add(visit)
    db.commit()
    db.refresh(visit)

    # Notify Admins & Venture Owners immediately
    admins = db.query(User).filter(User.system_role.in_(["ADMIN", "SUPER_ADMIN", "OWNER"])).all()
    for admin_user in admins:
        db.add(Notification(
            user_id=admin_user.id,
            title="New Site Visit Scheduled",
            message=f"{data.visitor_name} requested site visit for {venture.name} on {data.preferred_date} ({data.preferred_time_slot}).",
            link="/admin/site-visits"
        ))

    # Audit log
    db.add(AuditLog(
        entity_type="SiteVisitRequest",
        entity_id=visit.id,
        action="CLIENT_BOOKED_SITE_VISIT",
        actor_id=user_id,
        details={
            "venture_id": venture_id,
            "plot_id": data.plot_id,
            "date": data.preferred_date,
            "transport": data.transport_required
        }
    ))
    db.commit()

    return _format_site_visit(visit, db)

@router.post("", response_model=VentureResponse)
def create_venture(data: VentureCreate, payload: dict = Depends(get_current_user_payload), db: Session = Depends(get_db)):
    org_id = payload.get("org_id", "org_plotsphere_prime")
    venture = Venture(
        organization_id=org_id,
        name=data.name,
        slug=data.slug,
        location=data.location,
        city=data.city,
        state=data.state,
        country=data.country,
        district=data.district,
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
        total_area_acres=data.total_area_acres,
        description=data.description,
        master_layout_url=data.master_layout_url,
        latitude=data.latitude,
        longitude=data.longitude,
        entrance_latitude=data.entrance_latitude,
        entrance_longitude=data.entrance_longitude,
        rera_number=data.rera_number,
        landmarks=data.landmarks
    )
    db.add(venture)
    db.commit()
    db.refresh(venture)
    
    # Audit Log
    db.add(AuditLog(
        organization_id=org_id,
        actor_id=payload.get("sub"),
        action="VENTURE_CREATED",
        entity_type="VENTURE",
        entity_id=venture.id,
        details={"name": venture.name, "location": venture.location}
    ))
    db.commit()

    return _format_venture(venture, db)

@router.get("/{venture_id}/panoramas", response_model=List[VentureMediaResponse])
def get_venture_panoramas(venture_id: str, db: Session = Depends(get_db)):
    panos = db.query(VentureMedia).filter(
        VentureMedia.venture_id == venture_id,
        VentureMedia.media_type == "PANORAMA_360",
        VentureMedia.is_published == True
    ).all()
    return [_format_media(p) for p in panos]

@router.get("/plots/{plot_id}/panorama")
def get_plot_panorama(plot_id: str, db: Session = Depends(get_db)):
    plot = db.query(Plot).filter(Plot.id == plot_id).first()
    if not plot:
        raise HTTPException(status_code=404, detail="Plot not found")
    
    pano = None
    if plot.panorama_id:
        pano = db.query(VentureMedia).filter(VentureMedia.id == plot.panorama_id).first()
    if not pano:
        pano = db.query(VentureMedia).filter(
            VentureMedia.plot_id == plot_id,
            VentureMedia.media_type == "PANORAMA_360"
        ).first()

    if pano:
        return {
            "has_panorama": True,
            "plot_id": plot_id,
            "plot_number": plot.plot_number,
            "panorama": _format_media(pano)
        }

    # Find fallback nearest panorama (e.g. entrance or main avenue)
    nearest = db.query(VentureMedia).filter(
        VentureMedia.venture_id == plot.venture_id,
        VentureMedia.media_type == "PANORAMA_360",
        VentureMedia.is_published == True
    ).first()

    return {
        "has_panorama": False,
        "plot_id": plot_id,
        "plot_number": plot.plot_number,
        "message": "360° view is not available for this plot yet.",
        "nearest_panorama": _format_media(nearest) if nearest else None
    }

@router.get("/plots/{plot_id}", response_model=PlotResponse)
def get_plot_details(plot_id: str, db: Session = Depends(get_db)):
    p = db.query(Plot).filter(Plot.id == plot_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Plot not found")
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

@router.get("/{venture_id}/plots", response_model=List[PlotResponse])
def get_venture_plots(venture_id: str, db: Session = Depends(get_db)):
    plots = db.query(Plot).filter(Plot.venture_id == venture_id).order_by(Plot.plot_number).all()
    return [
        PlotResponse(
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
        for p in plots
    ]

@router.post("/{venture_id}/plots", response_model=PlotResponse)
def add_plot(venture_id: str, data: PlotCreate, payload: dict = Depends(get_current_user_payload), db: Session = Depends(get_db)):
    venture = db.query(Venture).filter(Venture.id == venture_id).first()
    if not venture:
        raise HTTPException(status_code=404, detail="Venture not found")

    total_price = data.total_price if data.total_price else (data.area_sq_yards * data.price_per_sq_yard)
    
    plot = Plot(
        venture_id=venture_id,
        plot_number=data.plot_number,
        area_sq_yards=data.area_sq_yards,
        dimension_length=data.dimension_length,
        dimension_width=data.dimension_width,
        facing=data.facing,
        road_width_ft=data.road_width_ft,
        price_per_sq_yard=data.price_per_sq_yard,
        total_price=total_price,
        currency=data.currency or "INR",
        status=data.status or "AVAILABLE",
        features=data.features,
        associated_image_url=data.associated_image_url,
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

    # Update venture counts
    venture.total_plots = db.query(Plot).filter(Plot.venture_id == venture_id).count()
    venture.available_plots = db.query(Plot).filter(Plot.venture_id == venture_id, Plot.status == "AVAILABLE").count()
    db.commit()

    return PlotResponse(
        id=plot.id,
        venture_id=plot.venture_id,
        plot_number=plot.plot_number,
        area_sq_yards=plot.area_sq_yards,
        dimension_length=plot.dimension_length,
        dimension_width=plot.dimension_width,
        facing=plot.facing,
        road_width_ft=plot.road_width_ft,
        price_per_sq_yard=plot.price_per_sq_yard,
        total_price=plot.total_price,
        currency=plot.currency or "INR",
        status=plot.status,
        features=plot.features or [],
        associated_image_url=plot.associated_image_url,
        boundary_coordinates=plot.boundary_coordinates,
        boundary_geo=plot.boundary_geo,
        panorama_id=plot.panorama_id,
        unit_type=plot.unit_type or "PLOT",
        bhk=plot.bhk,
        floor_number=plot.floor_number,
        built_up_area_sq_ft=plot.built_up_area_sq_ft
    )

@router.post("/plots/{plot_id}/book")
def book_plot(plot_id: str, data: BookingCreate, payload: dict = Depends(get_current_user_payload), db: Session = Depends(get_db)):
    """
    Concurrency-safe atomic plot booking.
    Guarantees that two concurrent requests cannot book the same plot twice.
    """
    user_id = payload.get("sub", "usr_client")

    # Atomic conditional update
    stmt = (
        update(Plot)
        .where(Plot.id == plot_id)
        .where(Plot.status == "AVAILABLE")
        .values(status="BOOKED")
    )
    result = db.execute(stmt)

    if result.rowcount == 0:
        # Check current status for precise error explanation
        existing = db.query(Plot).filter(Plot.id == plot_id).first()
        if not existing:
            raise HTTPException(status_code=404, detail="Plot not found")
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Plot is no longer available. Current status: {existing.status}. Concurrency lock prevented duplicate reservation."
        )

    # Create official booking record
    booking = Booking(
        plot_id=plot_id,
        customer_id=user_id,
        booking_amount=data.booking_amount,
        total_agreed_price=data.total_agreed_price,
        booking_status="CONFIRMED",
        notes=data.notes
    )
    db.add(booking)

    # Record complete immutable audit entry
    audit = AuditLog(
        organization_id=payload.get("org_id", "org_plotsphere_prime"),
        actor_id=user_id,
        action="PLOT_BOOKED_ATOMIC",
        entity_type="PLOT",
        entity_id=plot_id,
        details={
            "booking_amount": data.booking_amount,
            "total_agreed_price": data.total_agreed_price,
            "previous_status": "AVAILABLE",
            "new_status": "BOOKED"
        }
    )
    db.add(audit)
    db.commit()

    return {
        "success": True,
        "message": "Plot booked successfully with concurrency guarantee.",
        "booking_id": booking.id,
        "plot_id": plot_id,
        "status": "BOOKED",
        "booking_date": booking.booking_date.isoformat()
    }
