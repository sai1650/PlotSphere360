from typing import Optional, List, Any
from datetime import datetime
from pydantic import BaseModel

class PlotCreate(BaseModel):
    plot_number: str
    area_sq_yards: float
    dimension_length: Optional[float] = 50.0
    dimension_width: Optional[float] = 36.0
    facing: Optional[str] = "EAST"
    road_width_ft: float = 40.0
    price_per_sq_yard: float
    total_price: Optional[float] = None
    currency: str = "INR"
    status: Optional[str] = "AVAILABLE"
    associated_image_url: Optional[str] = None
    features: List[str] = []
    boundary_coordinates: Optional[Any] = None
    boundary_geo: Optional[Any] = None
    panorama_id: Optional[str] = None
    unit_type: Optional[str] = "PLOT"
    bhk: Optional[int] = None
    floor_number: Optional[int] = None
    built_up_area_sq_ft: Optional[float] = None

class PlotUpdate(BaseModel):
    plot_number: Optional[str] = None
    area_sq_yards: Optional[float] = None
    dimension_length: Optional[float] = None
    dimension_width: Optional[float] = None
    facing: Optional[str] = None
    road_width_ft: Optional[float] = None
    price_per_sq_yard: Optional[float] = None
    total_price: Optional[float] = None
    currency: Optional[str] = None
    status: Optional[str] = None
    associated_image_url: Optional[str] = None
    features: Optional[List[str]] = None
    boundary_coordinates: Optional[Any] = None
    boundary_geo: Optional[Any] = None
    panorama_id: Optional[str] = None
    unit_type: Optional[str] = None
    bhk: Optional[int] = None
    floor_number: Optional[int] = None
    built_up_area_sq_ft: Optional[float] = None

class PlotStatusUpdate(BaseModel):
    status: str
    notes: Optional[str] = None

class PlotBatchImportItem(BaseModel):
    plot_number: str
    area_sq_yards: float
    dimension_length: Optional[float] = 50.0
    dimension_width: Optional[float] = 36.0
    facing: Optional[str] = "EAST"
    road_width_ft: Optional[float] = 40.0
    price_per_sq_yard: float
    total_price: Optional[float] = None
    status: Optional[str] = "AVAILABLE"
    associated_image_url: Optional[str] = None
    features: Optional[List[str]] = []
    boundary_coordinates: Optional[Any] = None

class PlotBatchImportRequest(BaseModel):
    plots: List[PlotBatchImportItem]

class PlotResponse(BaseModel):
    id: str
    venture_id: str
    plot_number: str
    area_sq_yards: float
    dimension_length: float
    dimension_width: float
    facing: str
    road_width_ft: float
    price_per_sq_yard: float
    total_price: float
    currency: str = "INR"
    status: str
    features: List[str]
    associated_image_url: Optional[str] = None
    boundary_coordinates: Optional[Any] = None
    boundary_geo: Optional[Any] = None
    panorama_id: Optional[str] = None
    unit_type: Optional[str] = "PLOT"
    bhk: Optional[int] = None
    floor_number: Optional[int] = None
    built_up_area_sq_ft: Optional[float] = None

class VentureMediaCreate(BaseModel):
    title: str
    description: Optional[str] = None
    media_url: str
    thumbnail_url: Optional[str] = None
    category: str # ENTRANCE, DRONE_AERIAL, ROADS_INFRA, LAYOUT_PLAN, SITE_PROGRESS, PLOT_SPECIFIC
    media_type: Optional[str] = "STANDARD_IMAGE" # STANDARD_IMAGE, PANORAMA_360, VIDEO_360, STREET_VIEW
    plot_id: Optional[str] = None
    source: Optional[str] = "Admin Verified Inspection"
    attribution: Optional[str] = None
    verification_status: str = "VERIFIED" # VERIFIED, BUILDER_AUTHORIZED, GOOGLE_PLACES, REPRESENTATIVE
    is_published: bool = True
    captured_date: Optional[str] = None
    hotspots: Optional[Any] = None
    pitch: Optional[float] = 0.0
    yaw: Optional[float] = 0.0
    google_photo_reference: Optional[str] = None
    is_street_view: Optional[bool] = False
    metadata_info: Optional[Any] = None

class VentureMediaResponse(BaseModel):
    id: str
    venture_id: str
    title: str
    description: Optional[str] = None
    media_url: str
    thumbnail_url: Optional[str] = None
    category: str
    media_type: Optional[str] = "STANDARD_IMAGE"
    plot_id: Optional[str] = None
    source: Optional[str] = None
    attribution: Optional[str] = None
    verification_status: str
    is_published: bool
    captured_date: Optional[str] = None
    hotspots: Optional[Any] = None
    pitch: Optional[float] = 0.0
    yaw: Optional[float] = 0.0
    google_photo_reference: Optional[str] = None
    is_street_view: Optional[bool] = False
    metadata_info: Optional[Any] = None
    created_at: Optional[datetime] = None

class SiteVisitCreate(BaseModel):
    plot_id: Optional[str] = None
    preferred_date: str
    preferred_time_slot: str = "10:00 AM - 12:00 PM"
    visitor_name: str
    visitor_phone: str
    transport_required: bool = False
    pickup_location: Optional[str] = None
    notes: Optional[str] = None

class SiteVisitResponse(BaseModel):
    id: str
    client_id: str
    venture_id: str
    venture_name: Optional[str] = None
    venture_location: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    plot_id: Optional[str] = None
    plot_number: Optional[str] = None
    preferred_date: str
    preferred_time_slot: str
    visitor_name: str
    visitor_phone: str
    transport_required: bool
    pickup_location: Optional[str] = None
    status: str
    notes: Optional[str] = None
    admin_notes: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

class SiteVisitStatusUpdate(BaseModel):
    status: str # CONFIRMED, RESCHEDULED, COMPLETED, CANCELLED
    admin_notes: Optional[str] = None
    preferred_date: Optional[str] = None
    preferred_time_slot: Optional[str] = None

class EnquiryCreate(BaseModel):
    venture_id: str
    plot_id: Optional[str] = None
    plot_number: Optional[str] = None
    name: str
    phone: str
    email: str
    preferred_budget: Optional[float] = None
    preferred_facing: Optional[str] = None
    requirements: Optional[str] = None
    consent_given: bool = True

class EnquiryUpdate(BaseModel):
    status: Optional[str] = None # NEW, CONTACTED, INTERESTED, SITE_VISIT_SCHEDULED, NEGOTIATION, CONVERTED, NOT_INTERESTED
    follow_up_notes: Optional[str] = None

class EnquiryResponse(BaseModel):
    id: str
    client_id: Optional[str] = None
    venture_id: str
    venture_name: Optional[str] = None
    venture_location: Optional[str] = None
    plot_id: Optional[str] = None
    plot_number: Optional[str] = None
    name: str
    email: str
    phone: str
    preferred_budget: Optional[float] = None
    preferred_facing: Optional[str] = None
    requirements: Optional[str] = None
    status: str
    follow_up_notes: Optional[str] = None
    status_history: Optional[List[Any]] = []
    consent_given: bool = True
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

class VentureCreate(BaseModel):
    name: str
    slug: Optional[str] = None
    location: str
    city: str
    state: str = "Telangana"
    country: str = "India"
    district: Optional[str] = "Rangareddy"
    locality: Optional[str] = None
    property_type: Optional[str] = "PLOTTED_VENTURE"
    google_place_id: Optional[str] = None
    street_view_available: Optional[bool] = False
    street_view_pano_id: Optional[str] = None
    street_view_coords: Optional[Any] = None
    price_range_min: Optional[float] = None
    price_range_max: Optional[float] = None
    price_per_unit: Optional[float] = None
    unit_measure: Optional[str] = "sq. yd."
    developer_name: Optional[str] = None
    developer_phone: Optional[str] = None
    developer_email: Optional[str] = None
    units_summary: Optional[str] = None
    total_area_acres: Optional[float] = 0.0
    description: Optional[str] = None
    master_layout_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    entrance_latitude: Optional[float] = None
    entrance_longitude: Optional[float] = None
    rera_number: Optional[str] = None
    approval_documents: Optional[Any] = []
    landmarks: Optional[Any] = None
    status: Optional[str] = "ACTIVE"

class VentureUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    location: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    district: Optional[str] = None
    locality: Optional[str] = None
    property_type: Optional[str] = None
    google_place_id: Optional[str] = None
    street_view_available: Optional[bool] = None
    street_view_pano_id: Optional[str] = None
    street_view_coords: Optional[Any] = None
    price_range_min: Optional[float] = None
    price_range_max: Optional[float] = None
    price_per_unit: Optional[float] = None
    unit_measure: Optional[str] = None
    developer_name: Optional[str] = None
    developer_phone: Optional[str] = None
    developer_email: Optional[str] = None
    units_summary: Optional[str] = None
    total_area_acres: Optional[float] = None
    description: Optional[str] = None
    master_layout_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    entrance_latitude: Optional[float] = None
    entrance_longitude: Optional[float] = None
    rera_number: Optional[str] = None
    approval_documents: Optional[Any] = None
    landmarks: Optional[Any] = None
    status: Optional[str] = None

class VentureResponse(BaseModel):
    id: str
    organization_id: str
    name: str
    slug: str
    location: str
    city: str
    state: str
    country: str = "India"
    district: Optional[str] = None
    locality: Optional[str] = None
    property_type: Optional[str] = "PLOTTED_VENTURE"
    google_place_id: Optional[str] = None
    street_view_available: Optional[bool] = False
    street_view_pano_id: Optional[str] = None
    street_view_coords: Optional[Any] = None
    price_range_min: Optional[float] = None
    price_range_max: Optional[float] = None
    price_per_unit: Optional[float] = None
    unit_measure: Optional[str] = "sq. yd."
    developer_name: Optional[str] = None
    developer_phone: Optional[str] = None
    developer_email: Optional[str] = None
    units_summary: Optional[str] = None
    total_area_acres: Optional[float] = None
    total_plots: int
    available_plots: int
    status: str
    master_layout_url: Optional[str] = None
    description: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    entrance_latitude: Optional[float] = None
    entrance_longitude: Optional[float] = None
    rera_number: Optional[str] = None
    approval_documents: Optional[Any] = []
    landmarks: Optional[Any] = None
    media_items: Optional[List[VentureMediaResponse]] = []

class BookingCreate(BaseModel):
    plot_id: str
    booking_amount: float
    total_agreed_price: float
    notes: Optional[str] = None
