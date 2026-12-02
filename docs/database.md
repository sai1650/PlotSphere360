# PlotSphere AI 360 - Comprehensive Database Schema Specification

## 1. Relational Entity Overview

The schema is built for PostgreSQL with full ACID guarantees, strong foreign key constraints, composite unique indexes for concurrency control, and audit triggers.

### Core Domain Clusters:
1. **Tenancy & Auth**: `organizations`, `users`, `roles`, `organization_members`, `audit_logs`
2. **Venture & Land Inventory**: `ventures`, `plots`, `plot_layouts`, `plot_images`
3. **Properties & Units**: `properties`, `rooms`
4. **CRM & Transactions**: `customers`, `leads`, `bookings`, `sales`
5. **AI Architectural Design**: `design_projects`, `design_versions`, `generated_images`, `design_requirements`
6. **Finishes & Materials**: `material_catalog`, `customization_selections`
7. **Builder Estimation**: `builder_requests`, `quotations`, `quotation_items`, `quotation_revisions`
8. **Construction Execution**: `construction_projects`, `construction_milestones`, `construction_tasks`, `site_evidence`, `inspections`, `correction_requests`
9. **Collaboration & Finance**: `messages`, `notifications`, `payments`, `documents`, `approvals`

---

## 2. Table Definitions & Constraints

### 2.1 Multi-Tenant Core

```sql
CREATE TABLE organizations (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    tier VARCHAR(50) DEFAULT 'ENTERPRISE',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    avatar_url TEXT,
    system_role VARCHAR(50) NOT NULL, -- SUPER_ADMIN, OWNER, CLIENT, BUILDER, ARCHITECT, SITE_ENGINEER, SALES_EXEC
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE organization_members (
    id VARCHAR(36) PRIMARY KEY,
    organization_id VARCHAR(36) REFERENCES organizations(id) ON DELETE CASCADE,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_org_user UNIQUE (organization_id, user_id)
);
```

### 2.2 Ventures & Plots

```sql
CREATE TABLE ventures (
    id VARCHAR(36) PRIMARY KEY,
    organization_id VARCHAR(36) REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    country VARCHAR(100) DEFAULT 'USA',
    total_area_acres NUMERIC(10, 2),
    total_plots INT DEFAULT 0,
    available_plots INT DEFAULT 0,
    status VARCHAR(50) DEFAULT 'ACTIVE', -- PLANNING, ACTIVE, COMPLETED
    master_layout_url TEXT,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_org_venture_slug UNIQUE (organization_id, slug)
);

CREATE TABLE plots (
    id VARCHAR(36) PRIMARY KEY,
    venture_id VARCHAR(36) REFERENCES ventures(id) ON DELETE CASCADE,
    plot_number VARCHAR(50) NOT NULL,
    area_sq_yards NUMERIC(10, 2) NOT NULL,
    dimension_length NUMERIC(8, 2) NOT NULL,
    dimension_width NUMERIC(8, 2) NOT NULL,
    facing VARCHAR(20) NOT NULL, -- NORTH, SOUTH, EAST, WEST, NORTH_EAST, etc.
    road_width_ft NUMERIC(6, 2) NOT NULL DEFAULT 40.0,
    price_per_sq_yard NUMERIC(12, 2) NOT NULL,
    total_price NUMERIC(14, 2) NOT NULL,
    status VARCHAR(30) DEFAULT 'AVAILABLE', -- AVAILABLE, RESERVED, BOOKED, SOLD
    boundary_coordinates JSONB, -- GeoJSON or SVG polygon coordinates
    features JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_venture_plot_number UNIQUE (venture_id, plot_number)
);

CREATE TABLE bookings (
    id VARCHAR(36) PRIMARY KEY,
    plot_id VARCHAR(36) REFERENCES plots(id) ON DELETE RESTRICT,
    customer_id VARCHAR(36) REFERENCES users(id) ON DELETE RESTRICT,
    sales_rep_id VARCHAR(36) REFERENCES users(id),
    booking_amount NUMERIC(12, 2) NOT NULL,
    total_agreed_price NUMERIC(14, 2) NOT NULL,
    booking_status VARCHAR(50) DEFAULT 'CONFIRMED', -- PENDING, CONFIRMED, CANCELLED
    booking_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### 2.3 AI Home Design Studio

```sql
CREATE TABLE design_projects (
    id VARCHAR(36) PRIMARY KEY,
    organization_id VARCHAR(36) REFERENCES organizations(id) ON DELETE CASCADE,
    client_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
    plot_id VARCHAR(36) REFERENCES plots(id) ON DELETE SET NULL,
    project_title VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'CONCEPT_DRAFT', -- CONCEPT_DRAFT, REFINING, APPROVED_BY_CLIENT, SENT_TO_BUILDER
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE design_versions (
    id VARCHAR(36) PRIMARY KEY,
    design_project_id VARCHAR(36) REFERENCES design_projects(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    user_prompt TEXT NOT NULL,
    extracted_specifications JSONB NOT NULL,
    clarification_qa JSONB DEFAULT '[]',
    concept_summary TEXT,
    is_client_selected BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE generated_images (
    id VARCHAR(36) PRIMARY KEY,
    design_version_id VARCHAR(36) REFERENCES design_versions(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    prompt_used TEXT NOT NULL,
    perspective VARCHAR(50) NOT NULL, -- EXTERIOR_FRONT, DOUBLE_HEIGHT_LIVING, MASTER_SUITE, MODULAR_KITCHEN
    generation_provider VARCHAR(50) NOT NULL,
    is_concept_visualization BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### 2.4 Interior Customization & Builder Quotation

```sql
CREATE TABLE material_catalog (
    id VARCHAR(36) PRIMARY KEY,
    category VARCHAR(100) NOT NULL, -- WALL_PAINT, FLOORING, FALSE_CEILING, LIGHTING, MODULAR_KITCHEN, BATHROOM
    name VARCHAR(255) NOT NULL,
    product_code VARCHAR(100) NOT NULL,
    manufacturer VARCHAR(150),
    specifications JSONB DEFAULT '{}',
    unit_cost NUMERIC(10, 2) NOT NULL,
    unit_type VARCHAR(50) NOT NULL, -- SQ_FT, UNIT, RUNNING_FT
    texture_url TEXT,
    preview_color VARCHAR(30),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE builder_requests (
    id VARCHAR(36) PRIMARY KEY,
    client_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
    builder_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    design_version_id VARCHAR(36) REFERENCES design_versions(id) ON DELETE SET NULL,
    plot_id VARCHAR(36) REFERENCES plots(id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'SUBMITTED', -- SUBMITTED, UNDER_REVIEW, QUOTATION_ISSUED, ACCEPTED, REJECTED
    requirements_brief JSONB NOT NULL,
    target_budget NUMERIC(14, 2),
    expected_handover_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE quotations (
    id VARCHAR(36) PRIMARY KEY,
    builder_request_id VARCHAR(36) REFERENCES builder_requests(id) ON DELETE CASCADE,
    builder_id VARCHAR(36) REFERENCES users(id) ON DELETE RESTRICT,
    version_number INT DEFAULT 1,
    subtotal_civil NUMERIC(14, 2) NOT NULL,
    subtotal_mep NUMERIC(14, 2) NOT NULL,
    subtotal_finishes NUMERIC(14, 2) NOT NULL,
    subtotal_labor NUMERIC(14, 2) NOT NULL,
    taxes NUMERIC(14, 2) NOT NULL,
    contingency_percentage NUMERIC(5, 2) DEFAULT 5.0,
    total_amount NUMERIC(14, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'DRAFT', -- DRAFT, SENT_TO_CLIENT, UNDER_NEGOTIATION, APPROVED, REJECTED
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE quotation_items (
    id VARCHAR(36) PRIMARY KEY,
    quotation_id VARCHAR(36) REFERENCES quotations(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL, -- CIVIL, FOUNDATION, ELECTRICAL, PLUMBING, PAINTING, FLOORING, CEILING, KITCHEN
    item_description TEXT NOT NULL,
    quantity NUMERIC(10, 2) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    unit_rate NUMERIC(12, 2) NOT NULL,
    amount NUMERIC(14, 2) NOT NULL,
    notes TEXT
);
```

### 2.5 Construction Tracking & Design vs Reality Verification

```sql
CREATE TABLE construction_projects (
    id VARCHAR(36) PRIMARY KEY,
    organization_id VARCHAR(36) REFERENCES organizations(id) ON DELETE CASCADE,
    client_id VARCHAR(36) REFERENCES users(id) ON DELETE RESTRICT,
    builder_id VARCHAR(36) REFERENCES users(id) ON DELETE RESTRICT,
    site_engineer_id VARCHAR(36) REFERENCES users(id),
    plot_id VARCHAR(36) REFERENCES plots(id),
    approved_quotation_id VARCHAR(36) REFERENCES quotations(id),
    project_title VARCHAR(255) NOT NULL,
    start_date DATE NOT NULL,
    target_handover_date DATE NOT NULL,
    actual_handover_date DATE,
    overall_progress_percentage NUMERIC(5, 2) DEFAULT 0.0,
    status VARCHAR(50) DEFAULT 'IN_PROGRESS', -- PLANNING, IN_PROGRESS, ON_HOLD, COMPLETED, HANDED_OVER
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE construction_milestones (
    id VARCHAR(36) PRIMARY KEY,
    construction_project_id VARCHAR(36) REFERENCES construction_projects(id) ON DELETE CASCADE,
    milestone_name VARCHAR(150) NOT NULL, -- FOUNDATION, STRUCTURAL, BRICKWORK, ELECTRICAL, PLUMBING, FLOORING, PAINTING, CEILING, KITCHEN, FURNITURE, FINISHING, FINAL_INSPECTION
    sequence_order INT NOT NULL,
    weight_percentage NUMERIC(5, 2) NOT NULL,
    progress_percentage NUMERIC(5, 2) DEFAULT 0.0,
    status VARCHAR(50) DEFAULT 'UPCOMING', -- UPCOMING, IN_PROGRESS, VERIFICATION_PENDING, COMPLETED, DELAYED
    start_date DATE,
    target_completion_date DATE,
    actual_completion_date DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE site_evidence (
    id VARCHAR(36) PRIMARY KEY,
    milestone_id VARCHAR(36) REFERENCES construction_milestones(id) ON DELETE CASCADE,
    uploader_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    media_url TEXT NOT NULL,
    media_type VARCHAR(30) NOT NULL, -- IMAGE, VIDEO
    room_tag VARCHAR(100),
    caption TEXT,
    gps_coordinates JSONB,
    captured_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE inspections (
    id VARCHAR(36) PRIMARY KEY,
    milestone_id VARCHAR(36) REFERENCES construction_milestones(id) ON DELETE CASCADE,
    inspector_id VARCHAR(36) REFERENCES users(id) ON DELETE RESTRICT,
    left_reference_image_url TEXT NOT NULL, -- Approved AI design / spec
    right_site_evidence_url TEXT NOT NULL, -- Site photo
    ai_advisory_findings JSONB, -- Detected deviations, material consistency notes
    checklist_results JSONB NOT NULL,
    inspector_decision VARCHAR(50) NOT NULL, -- APPROVED, CORRECTION_REQUIRED, REJECTED
    inspector_remarks TEXT,
    inspected_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE messages (
    id VARCHAR(36) PRIMARY KEY,
    conversation_channel_id VARCHAR(100) NOT NULL,
    sender_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
    recipient_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    attachment_urls JSONB DEFAULT '[]',
    is_read BOOLEAN DEFAULT FALSE,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```
