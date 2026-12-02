import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Column, String, Text, Boolean, Integer, Float, DateTime, ForeignKey, JSON
)
from sqlalchemy.orm import relationship
from app.db.session import Base

def generate_uuid():
    return str(uuid.uuid4())

def get_utc_now():
    return datetime.now(timezone.utc)

# 1. Tenancy & Authentication
class Organization(Base):
    __tablename__ = "organizations"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(255), nullable=False)
    slug = Column(String(100), unique=True, nullable=False)
    tier = Column(String(50), default="ENTERPRISE")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=get_utc_now)
    updated_at = Column(DateTime, default=get_utc_now, onupdate=get_utc_now)

    ventures = relationship("Venture", back_populates="organization", cascade="all, delete-orphan")
    members = relationship("OrganizationMember", back_populates="organization", cascade="all, delete-orphan")

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=True)
    avatar_url = Column(Text, nullable=True)
    system_role = Column(String(50), nullable=False) # OWNER, CLIENT, BUILDER, ARCHITECT, SITE_ENGINEER, SALES_EXEC, SUPER_ADMIN
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=get_utc_now)

    bookings = relationship("Booking", back_populates="customer", foreign_keys="Booking.customer_id")
    design_projects = relationship("DesignProject", back_populates="client")
    builder_requests = relationship("BuilderRequest", back_populates="client", foreign_keys="BuilderRequest.client_id")
    assigned_quotations = relationship("Quotation", back_populates="builder", foreign_keys="Quotation.builder_id")

class OrganizationMember(Base):
    __tablename__ = "organization_members"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    organization_id = Column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    role = Column(String(50), nullable=False)
    joined_at = Column(DateTime, default=get_utc_now)

    organization = relationship("Organization", back_populates="members")
    user = relationship("User")

# 2. Ventures & Plots (Real Estate ERP)
class Venture(Base):
    __tablename__ = "ventures"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    organization_id = Column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    slug = Column(String(255), nullable=False, index=True)
    location = Column(String(255), nullable=False)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    country = Column(String(100), default="India")
    district = Column(String(100), nullable=True) # Official Telangana District
    locality = Column(String(100), nullable=True) # e.g. Gachibowli, Miyapur, Kondapur, Khammam, Palwancha
    property_type = Column(String(50), default="PLOTTED_VENTURE") # PLOTTED_VENTURE, RESIDENTIAL_PLOT, APARTMENT_FLAT, GATED_COMMUNITY, VILLA, INDEPENDENT_HOUSE
    google_place_id = Column(String(100), nullable=True)
    street_view_available = Column(Boolean, default=False)
    street_view_pano_id = Column(String(100), nullable=True)
    street_view_coords = Column(JSON, nullable=True)
    price_range_min = Column(Float, nullable=True)
    price_range_max = Column(Float, nullable=True)
    price_per_unit = Column(Float, nullable=True)
    unit_measure = Column(String(20), default="sq. yd.") # sq. yd. or sq. ft.
    developer_name = Column(String(255), nullable=True)
    developer_phone = Column(String(50), nullable=True)
    developer_email = Column(String(255), nullable=True)
    units_summary = Column(String(255), nullable=True)
    total_area_acres = Column(Float, nullable=True)
    total_plots = Column(Integer, default=0)
    available_plots = Column(Integer, default=0)
    status = Column(String(50), default="ACTIVE")
    master_layout_url = Column(Text, nullable=True)
    description = Column(Text, nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    entrance_latitude = Column(Float, nullable=True)
    entrance_longitude = Column(Float, nullable=True)
    rera_number = Column(String(100), nullable=True)
    approval_documents = Column(JSON, default=list)
    landmarks = Column(JSON, default=list)
    created_at = Column(DateTime, default=get_utc_now)
    updated_at = Column(DateTime, default=get_utc_now, onupdate=get_utc_now)

    organization = relationship("Organization", back_populates="ventures")
    plots = relationship("Plot", back_populates="venture", cascade="all, delete-orphan")
    media_items = relationship("VentureMedia", back_populates="venture", cascade="all, delete-orphan")

class VentureMedia(Base):
    __tablename__ = "venture_media"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    venture_id = Column(String(36), ForeignKey("ventures.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    media_url = Column(Text, nullable=False)
    thumbnail_url = Column(Text, nullable=True)
    category = Column(String(50), nullable=False) # ENTRANCE, DRONE_AERIAL, ROADS_INFRA, LAYOUT_PLAN, SITE_PROGRESS
    source = Column(String(255), nullable=True) # e.g. "Site Survey Drone Team", "Authorized Developer Archives"
    attribution = Column(String(255), nullable=True) # e.g. "© Google / Contributor", "PlotSphere Geospatial Team"
    verification_status = Column(String(50), default="VERIFIED") # VERIFIED, BUILDER_AUTHORIZED, GOOGLE_PLACES, REPRESENTATIVE
    is_published = Column(Boolean, default=True)
    captured_date = Column(String(50), nullable=True)
    metadata_info = Column(JSON, default=dict)
    plot_id = Column(String(36), ForeignKey("plots.id", ondelete="SET NULL"), nullable=True)
    media_type = Column(String(50), default="STANDARD_IMAGE") # STANDARD_IMAGE, PANORAMA_360, VIDEO_360, STREET_VIEW
    is_street_view = Column(Boolean, default=False)
    google_photo_reference = Column(String(255), nullable=True)
    hotspots = Column(JSON, default=list) # Navigation hotspots: [{ target_panorama_id, label, yaw, pitch }]
    pitch = Column(Float, default=0.0)
    yaw = Column(Float, default=0.0)
    uploaded_by = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=get_utc_now)
    updated_at = Column(DateTime, default=get_utc_now, onupdate=get_utc_now)

    venture = relationship("Venture", back_populates="media_items")
    plot = relationship("Plot", back_populates="media_items")

class SiteVisitRequest(Base):
    __tablename__ = "site_visit_requests"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    client_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    venture_id = Column(String(36), ForeignKey("ventures.id", ondelete="CASCADE"), nullable=False)
    plot_id = Column(String(36), ForeignKey("plots.id", ondelete="SET NULL"), nullable=True)
    preferred_date = Column(String(50), nullable=False)
    preferred_time_slot = Column(String(50), default="10:00 AM - 12:00 PM")
    visitor_name = Column(String(255), nullable=False)
    visitor_phone = Column(String(50), nullable=False)
    transport_required = Column(Boolean, default=False)
    pickup_location = Column(String(255), nullable=True)
    status = Column(String(50), default="SCHEDULED") # SCHEDULED, CONFIRMED, RESCHEDULED, COMPLETED, CANCELLED
    notes = Column(Text, nullable=True)
    admin_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=get_utc_now)
    updated_at = Column(DateTime, default=get_utc_now, onupdate=get_utc_now)

    client = relationship("User")
    venture = relationship("Venture")
    plot = relationship("Plot")

class Plot(Base):
    __tablename__ = "plots"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    venture_id = Column(String(36), ForeignKey("ventures.id", ondelete="CASCADE"), nullable=False)
    plot_number = Column(String(50), nullable=False, index=True)
    area_sq_yards = Column(Float, nullable=False)
    dimension_length = Column(Float, nullable=False)
    dimension_width = Column(Float, nullable=False)
    facing = Column(String(20), nullable=False) # NORTH, SOUTH, EAST, WEST, NORTH_EAST, etc.
    road_width_ft = Column(Float, default=40.0)
    price_per_sq_yard = Column(Float, nullable=False)
    total_price = Column(Float, nullable=False)
    currency = Column(String(10), default="INR")
    status = Column(String(30), default="AVAILABLE", index=True) # AVAILABLE, RESERVED, BOOKED, SOLD
    unit_type = Column(String(50), default="PLOT") # PLOT, FLAT, VILLA, INDEPENDENT_HOUSE
    bhk = Column(Integer, nullable=True) # For flats/villas: 2, 3, 4
    floor_number = Column(Integer, nullable=True) # For apartment flats
    built_up_area_sq_ft = Column(Float, nullable=True) # Built-up area for flats/villas
    boundary_coordinates = Column(JSON, nullable=True) # 2D Canvas SVG layout coordinates [{x, y}]
    boundary_geo = Column(JSON, nullable=True) # Georeferenced coordinates [{lat, lng}] for Google Maps Satellite
    features = Column(JSON, default=list) # e.g. ["Corner Plot", "Park Facing", "60ft Road Access"]
    panorama_id = Column(String(36), nullable=True) # Linked 360° panorama ID
    associated_image_url = Column(Text, nullable=True)
    created_at = Column(DateTime, default=get_utc_now)
    updated_at = Column(DateTime, default=get_utc_now, onupdate=get_utc_now)

    venture = relationship("Venture", back_populates="plots")
    bookings = relationship("Booking", back_populates="plot")
    property = relationship("Property", back_populates="plot", uselist=False)
    media_items = relationship("VentureMedia", back_populates="plot")

class PlotLayout(Base):
    __tablename__ = "plot_layouts"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    venture_id = Column(String(36), ForeignKey("ventures.id", ondelete="CASCADE"), nullable=False)
    layout_name = Column(String(255), nullable=False)
    svg_layout_data = Column(Text, nullable=True)
    width = Column(Integer, default=1200)
    height = Column(Integer, default=800)
    created_at = Column(DateTime, default=get_utc_now)

class PlotImage(Base):
    __tablename__ = "plot_images"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    plot_id = Column(String(36), ForeignKey("plots.id", ondelete="CASCADE"), nullable=False)
    image_url = Column(Text, nullable=False)
    caption = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=get_utc_now)

# 3. Properties & Units
class Property(Base):
    __tablename__ = "properties"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    plot_id = Column(String(36), ForeignKey("plots.id", ondelete="SET NULL"), nullable=True)
    title = Column(String(255), nullable=False)
    property_type = Column(String(50), default="DUPLEX") # DUPLEX, INDEPENDENT, LUXURY_VILLA
    built_up_area_sq_ft = Column(Float, nullable=False)
    bedrooms = Column(Integer, default=4)
    bathrooms = Column(Integer, default=4)
    floors = Column(Integer, default=2)
    construction_status = Column(String(50), default="UNDER_CONSTRUCTION") # COMPLETED, UNDER_CONSTRUCTION, READY_TO_MOVE
    price = Column(Float, nullable=False)
    features = Column(JSON, default=list)
    exterior_image_url = Column(Text, nullable=True)
    floor_plan_url = Column(Text, nullable=True)
    created_at = Column(DateTime, default=get_utc_now)

    plot = relationship("Plot", back_populates="property")
    rooms = relationship("Room", back_populates="property", cascade="all, delete-orphan")

class Room(Base):
    __tablename__ = "rooms"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    property_id = Column(String(36), ForeignKey("properties.id", ondelete="CASCADE"), nullable=False)
    room_type = Column(String(100), nullable=False) # LIVING_ROOM, MASTER_BEDROOM, MODULAR_KITCHEN, HOME_THEATRE
    dimension_l_ft = Column(Float, nullable=False)
    dimension_w_ft = Column(Float, nullable=False)
    height_ft = Column(Float, default=10.0) # Double height e.g. 21.0
    specifications = Column(JSON, default=dict)

    property = relationship("Property", back_populates="rooms")

# 4. CRM & Bookings
class Customer(Base):
    __tablename__ = "customers"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    email = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=True)
    city = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=get_utc_now)

class Lead(Base):
    __tablename__ = "leads"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    client_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    venture_id = Column(String(36), ForeignKey("ventures.id", ondelete="CASCADE"), nullable=False)
    plot_id = Column(String(36), ForeignKey("plots.id", ondelete="SET NULL"), nullable=True)
    plot_number = Column(String(50), nullable=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=False)
    preferred_budget = Column(Float, nullable=True)
    preferred_facing = Column(String(50), nullable=True)
    budget_range = Column(String(100), nullable=True)
    requirements = Column(Text, nullable=True)
    status = Column(String(50), default="NEW") # NEW, CONTACTED, INTERESTED, SITE_VISIT_SCHEDULED, NEGOTIATION, CONVERTED, NOT_INTERESTED
    follow_up_notes = Column(Text, nullable=True)
    status_history = Column(JSON, default=list)
    consent_given = Column(Boolean, default=True)
    created_at = Column(DateTime, default=get_utc_now)
    updated_at = Column(DateTime, default=get_utc_now, onupdate=get_utc_now)

    venture = relationship("Venture")
    plot = relationship("Plot")
    client = relationship("User")

class Booking(Base):
    __tablename__ = "bookings"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    plot_id = Column(String(36), ForeignKey("plots.id", ondelete="RESTRICT"), nullable=False)
    customer_id = Column(String(36), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    sales_rep_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    booking_amount = Column(Float, nullable=False)
    total_agreed_price = Column(Float, nullable=False)
    booking_status = Column(String(50), default="CONFIRMED") # PENDING, CONFIRMED, CANCELLED
    booking_date = Column(DateTime, default=get_utc_now)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=get_utc_now)

    plot = relationship("Plot", back_populates="bookings")
    customer = relationship("User", back_populates="bookings", foreign_keys=[customer_id])

class Sale(Base):
    __tablename__ = "sales"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    booking_id = Column(String(36), ForeignKey("bookings.id"), nullable=False)
    final_sale_amount = Column(Float, nullable=False)
    deed_registration_number = Column(String(100), nullable=True)
    sale_date = Column(DateTime, default=get_utc_now)

# 5. AI Home Design Studio
class DesignProject(Base):
    __tablename__ = "design_projects"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    organization_id = Column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    client_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    plot_id = Column(String(36), ForeignKey("plots.id", ondelete="SET NULL"), nullable=True)
    project_title = Column(String(255), nullable=False)
    status = Column(String(50), default="CONCEPT_DRAFT") # CONCEPT_DRAFT, REFINING, APPROVED_BY_CLIENT, SENT_TO_BUILDER
    created_at = Column(DateTime, default=get_utc_now)
    updated_at = Column(DateTime, default=get_utc_now, onupdate=get_utc_now)

    client = relationship("User", back_populates="design_projects")
    versions = relationship("DesignVersion", back_populates="design_project", cascade="all, delete-orphan")

class DesignVersion(Base):
    __tablename__ = "design_versions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    design_project_id = Column(String(36), ForeignKey("design_projects.id", ondelete="CASCADE"), nullable=False)
    version_number = Column(Integer, default=1)
    user_prompt = Column(Text, nullable=False)
    extracted_specifications = Column(JSON, default=dict)
    clarification_qa = Column(JSON, default=list)
    concept_summary = Column(Text, nullable=True)
    is_client_selected = Column(Boolean, default=False)
    created_at = Column(DateTime, default=get_utc_now)

    design_project = relationship("DesignProject", back_populates="versions")
    generated_images = relationship("GeneratedImage", back_populates="design_version", cascade="all, delete-orphan")

class GeneratedImage(Base):
    __tablename__ = "generated_images"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    design_version_id = Column(String(36), ForeignKey("design_versions.id", ondelete="CASCADE"), nullable=False)
    image_url = Column(Text, nullable=False)
    prompt_used = Column(Text, nullable=False)
    perspective = Column(String(50), nullable=False) # EXTERIOR_FRONT, DOUBLE_HEIGHT_LIVING, MASTER_SUITE, MODULAR_KITCHEN
    generation_provider = Column(String(50), default="PlotSphere Architectural Diffusion Engine")
    is_concept_visualization = Column(Boolean, default=True) # Always tagged as concept visualization
    created_at = Column(DateTime, default=get_utc_now)

    design_version = relationship("DesignVersion", back_populates="generated_images")

class DesignRequirement(Base):
    __tablename__ = "design_requirements"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    design_project_id = Column(String(36), ForeignKey("design_projects.id", ondelete="CASCADE"), nullable=False)
    room_name = Column(String(100), nullable=False)
    dimensions_desc = Column(String(100), nullable=True)
    style_preference = Column(String(100), nullable=True)
    special_features = Column(JSON, default=list)

# 6. Materials & Interior Customization Studio
class MaterialCatalog(Base):
    __tablename__ = "material_catalog"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    category = Column(String(100), nullable=False) # WALL_PAINT, FLOORING, FALSE_CEILING, LIGHTING, MODULAR_KITCHEN, COUNTERTOP
    name = Column(String(255), nullable=False)
    product_code = Column(String(100), nullable=False)
    manufacturer = Column(String(150), nullable=True)
    specifications = Column(JSON, default=dict)
    unit_cost = Column(Float, nullable=False)
    unit_type = Column(String(50), default="SQ_FT") # SQ_FT, UNIT, RUNNING_FT
    texture_url = Column(Text, nullable=True)
    preview_color = Column(String(30), nullable=True)
    created_at = Column(DateTime, default=get_utc_now)

class CustomizationSelection(Base):
    __tablename__ = "customization_selections"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    design_project_id = Column(String(36), ForeignKey("design_projects.id", ondelete="CASCADE"), nullable=False)
    material_id = Column(String(36), ForeignKey("material_catalog.id", ondelete="RESTRICT"), nullable=False)
    room_target = Column(String(100), nullable=False) # LIVING_ROOM, KITCHEN, MASTER_BEDROOM
    quantity = Column(Float, default=1.0)
    calculated_cost = Column(Float, default=0.0)
    selected_at = Column(DateTime, default=get_utc_now)

    material = relationship("MaterialCatalog")

# 7. Builder Requests & Itemized Quotation System
class BuilderRequest(Base):
    __tablename__ = "builder_requests"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    client_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    builder_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    design_version_id = Column(String(36), ForeignKey("design_versions.id", ondelete="SET NULL"), nullable=True)
    plot_id = Column(String(36), ForeignKey("plots.id", ondelete="SET NULL"), nullable=True)
    status = Column(String(50), default="SUBMITTED") # SUBMITTED, UNDER_REVIEW, QUOTATION_ISSUED, ACCEPTED, REJECTED
    requirements_brief = Column(JSON, default=dict)
    target_budget = Column(Float, nullable=True)
    expected_handover_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=get_utc_now)
    updated_at = Column(DateTime, default=get_utc_now, onupdate=get_utc_now)

    client = relationship("User", foreign_keys=[client_id], back_populates="builder_requests")
    builder = relationship("User", foreign_keys=[builder_id])
    quotations = relationship("Quotation", back_populates="builder_request", cascade="all, delete-orphan")

class Quotation(Base):
    __tablename__ = "quotations"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    builder_request_id = Column(String(36), ForeignKey("builder_requests.id", ondelete="CASCADE"), nullable=False)
    builder_id = Column(String(36), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    version_number = Column(Integer, default=1)
    subtotal_civil = Column(Float, default=0.0)
    subtotal_mep = Column(Float, default=0.0)
    subtotal_finishes = Column(Float, default=0.0)
    subtotal_labor = Column(Float, default=0.0)
    taxes = Column(Float, default=0.0)
    contingency_percentage = Column(Float, default=5.0)
    total_amount = Column(Float, default=0.0)
    status = Column(String(50), default="DRAFT") # DRAFT, SENT_TO_CLIENT, UNDER_NEGOTIATION, APPROVED, REJECTED
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=get_utc_now)
    updated_at = Column(DateTime, default=get_utc_now, onupdate=get_utc_now)

    builder_request = relationship("BuilderRequest", back_populates="quotations")
    builder = relationship("User", foreign_keys=[builder_id], back_populates="assigned_quotations")
    items = relationship("QuotationItem", back_populates="quotation", cascade="all, delete-orphan")
    revisions = relationship("QuotationRevision", back_populates="quotation", cascade="all, delete-orphan")

class QuotationItem(Base):
    __tablename__ = "quotation_items"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    quotation_id = Column(String(36), ForeignKey("quotations.id", ondelete="CASCADE"), nullable=False)
    category = Column(String(100), nullable=False) # CIVIL, FOUNDATION, ELECTRICAL, PLUMBING, PAINTING, FLOORING, CEILING, KITCHEN
    item_description = Column(Text, nullable=False)
    quantity = Column(Float, nullable=False)
    unit = Column(String(50), nullable=False)
    unit_rate = Column(Float, nullable=False)
    amount = Column(Float, nullable=False)
    notes = Column(Text, nullable=True)

    quotation = relationship("Quotation", back_populates="items")

class QuotationRevision(Base):
    __tablename__ = "quotation_revisions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    quotation_id = Column(String(36), ForeignKey("quotations.id", ondelete="CASCADE"), nullable=False)
    revision_number = Column(Integer, nullable=False)
    changes_summary = Column(Text, nullable=False)
    adjusted_amount = Column(Float, nullable=False)
    requested_by = Column(String(50), nullable=False) # CLIENT or BUILDER
    created_at = Column(DateTime, default=get_utc_now)

    quotation = relationship("Quotation", back_populates="revisions")

# 8. Construction Tracking & Design vs Reality Verification
class ConstructionProject(Base):
    __tablename__ = "construction_projects"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    organization_id = Column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    client_id = Column(String(36), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    builder_id = Column(String(36), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    site_engineer_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    plot_id = Column(String(36), ForeignKey("plots.id", ondelete="SET NULL"), nullable=True)
    approved_quotation_id = Column(String(36), ForeignKey("quotations.id", ondelete="SET NULL"), nullable=True)
    project_title = Column(String(255), nullable=False)
    start_date = Column(DateTime, default=get_utc_now)
    target_handover_date = Column(DateTime, nullable=False)
    actual_handover_date = Column(DateTime, nullable=True)
    overall_progress_percentage = Column(Float, default=0.0) # Calculated dynamically from weighted milestones
    status = Column(String(50), default="IN_PROGRESS") # PLANNING, IN_PROGRESS, ON_HOLD, COMPLETED, HANDED_OVER
    created_at = Column(DateTime, default=get_utc_now)
    updated_at = Column(DateTime, default=get_utc_now, onupdate=get_utc_now)

    milestones = relationship("ConstructionMilestone", back_populates="project", cascade="all, delete-orphan")
    client = relationship("User", foreign_keys=[client_id])
    builder = relationship("User", foreign_keys=[builder_id])
    site_engineer = relationship("User", foreign_keys=[site_engineer_id])
    approved_quotation = relationship("Quotation", foreign_keys=[approved_quotation_id])

class ConstructionMilestone(Base):
    __tablename__ = "construction_milestones"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    construction_project_id = Column(String(36), ForeignKey("construction_projects.id", ondelete="CASCADE"), nullable=False)
    milestone_name = Column(String(150), nullable=False) # FOUNDATION, STRUCTURAL, BRICKWORK, ELECTRICAL, PLUMBING, FLOORING, PAINTING, CEILING, KITCHEN, FURNITURE, FINISHING, FINAL_INSPECTION
    sequence_order = Column(Integer, nullable=False)
    weight_percentage = Column(Float, nullable=False) # Sum of all weights = 100.0
    progress_percentage = Column(Float, default=0.0)
    status = Column(String(50), default="UPCOMING") # UPCOMING, IN_PROGRESS, VERIFICATION_PENDING, COMPLETED, DELAYED
    start_date = Column(DateTime, nullable=True)
    target_completion_date = Column(DateTime, nullable=True)
    actual_completion_date = Column(DateTime, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=get_utc_now)
    updated_at = Column(DateTime, default=get_utc_now, onupdate=get_utc_now)

    project = relationship("ConstructionProject", back_populates="milestones")
    tasks = relationship("ConstructionTask", back_populates="milestone", cascade="all, delete-orphan")
    evidence_items = relationship("SiteEvidence", back_populates="milestone", cascade="all, delete-orphan")
    inspections = relationship("Inspection", back_populates="milestone", cascade="all, delete-orphan")

class ConstructionTask(Base):
    __tablename__ = "construction_tasks"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    milestone_id = Column(String(36), ForeignKey("construction_milestones.id", ondelete="CASCADE"), nullable=False)
    task_name = Column(String(255), nullable=False)
    assigned_worker_name = Column(String(100), nullable=True)
    is_completed = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)

    milestone = relationship("ConstructionMilestone", back_populates="tasks")

class SiteEvidence(Base):
    __tablename__ = "site_evidence"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    milestone_id = Column(String(36), ForeignKey("construction_milestones.id", ondelete="CASCADE"), nullable=False)
    uploader_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    media_url = Column(Text, nullable=False)
    media_type = Column(String(30), default="IMAGE") # IMAGE, VIDEO
    room_tag = Column(String(100), nullable=True)
    caption = Column(Text, nullable=True)
    gps_coordinates = Column(JSON, nullable=True)
    captured_at = Column(DateTime, default=get_utc_now)
    created_at = Column(DateTime, default=get_utc_now)

    milestone = relationship("ConstructionMilestone", back_populates="evidence_items")
    uploader = relationship("User")

class Inspection(Base):
    __tablename__ = "inspections"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    milestone_id = Column(String(36), ForeignKey("construction_milestones.id", ondelete="CASCADE"), nullable=False)
    inspector_id = Column(String(36), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    left_reference_image_url = Column(Text, nullable=False) # Approved AI Concept or Technical Spec
    right_site_evidence_url = Column(Text, nullable=False) # Real site photo
    ai_advisory_findings = Column(JSON, default=dict) # Advisory discrepancies (color matching, structural alignment)
    checklist_results = Column(JSON, default=list) # [{item: "Concrete curing check", passed: true}]
    inspector_decision = Column(String(50), nullable=False) # APPROVED, CORRECTION_REQUIRED, REJECTED
    inspector_remarks = Column(Text, nullable=True)
    inspected_at = Column(DateTime, default=get_utc_now)

    milestone = relationship("ConstructionMilestone", back_populates="inspections")
    inspector = relationship("User")

class CorrectionRequest(Base):
    __tablename__ = "correction_requests"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    inspection_id = Column(String(36), ForeignKey("inspections.id", ondelete="CASCADE"), nullable=False)
    description = Column(Text, nullable=False)
    assigned_contractor_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    status = Column(String(50), default="OPEN") # OPEN, RESOLVED, VERIFIED
    resolved_at = Column(DateTime, nullable=True)

# 9. Messaging, Notifications, Payments, Documents & Audits
class Message(Base):
    __tablename__ = "messages"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    conversation_channel_id = Column(String(100), nullable=False, index=True)
    sender_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    recipient_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    content = Column(Text, nullable=False)
    attachment_urls = Column(JSON, default=list)
    is_read = Column(Boolean, default=False)
    sent_at = Column(DateTime, default=get_utc_now)

    sender = relationship("User", foreign_keys=[sender_id])
    recipient = relationship("User", foreign_keys=[recipient_id])

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    link = Column(String(255), nullable=True)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=get_utc_now)

class Payment(Base):
    __tablename__ = "payments"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    amount = Column(Float, nullable=False)
    currency = Column(String(10), default="USD")
    payment_type = Column(String(50), default="PLOT_BOOKING") # PLOT_BOOKING, MILESTONE_ESCROW, ARCHITECT_FEE
    status = Column(String(50), default="PAID") # PENDING, PAID, FAILED, REFUNDED
    transaction_reference = Column(String(100), nullable=False)
    created_at = Column(DateTime, default=get_utc_now)

class Document(Base):
    __tablename__ = "documents"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    organization_id = Column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    document_type = Column(String(50), default="DEED") # DEED, BLUEPRINT, PERMIT, NOC, QUOTATION_PDF
    file_url = Column(Text, nullable=False)
    verified_by = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=get_utc_now)

class Approval(Base):
    __tablename__ = "approvals"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    entity_type = Column(String(50), nullable=False) # DESIGN_CONCEPT, QUOTATION, MILESTONE_RELEASE
    entity_id = Column(String(36), nullable=False)
    approver_id = Column(String(36), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    status = Column(String(50), default="APPROVED") # APPROVED, REJECTED
    comments = Column(Text, nullable=True)
    approved_at = Column(DateTime, default=get_utc_now)

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    organization_id = Column(String(36), nullable=True)
    actor_id = Column(String(36), nullable=True)
    action = Column(String(100), nullable=False) # e.g. "PLOT_BOOKED", "QUOTATION_APPROVED", "MILESTONE_UPDATED"
    entity_type = Column(String(50), nullable=False)
    entity_id = Column(String(36), nullable=False)
    details = Column(JSON, default=dict)
    ip_address = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=get_utc_now)
