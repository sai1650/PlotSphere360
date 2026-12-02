# PlotSphere AI 360 - REST & WebSocket API Specification

## 1. Overview & Conventions

- Base URL: `/api/v1`
- Content Type: `application/json`
- Authentication: Bearer JWT (`Authorization: Bearer <token>`)
- Multi-tenancy header: `X-Organization-ID: <org_uuid>`

---

## 2. API Endpoints by Domain

### 2.1 Authentication & Profile
- `POST /api/v1/auth/register` - Create new user account with role selection
- `POST /api/v1/auth/login` - Authenticate user, receive JWT & assigned role metadata
- `GET /api/v1/auth/me` - Current session details, permissions, and active organization
- `POST /api/v1/auth/demo-switch` - Quick role switch for prototype evaluation

### 2.2 Ventures & Master Layouts
- `GET /api/v1/ventures` - List all ventures for active organization
- `POST /api/v1/ventures` - Register new venture with zoning and dimension specs
- `GET /api/v1/ventures/{venture_id}` - Venture deep dive with aggregated plot statistics
- `GET /api/v1/ventures/{venture_id}/plots` - Interactive plot layout with real-time status
- `POST /api/v1/ventures/{venture_id}/plots` - Add plot with boundary polygon & facing

### 2.3 Concurrency-Safe Plot Reservation & CRM
- `POST /api/v1/plots/{plot_id}/lock` - Temporary transactional hold during checkout
- `POST /api/v1/plots/{plot_id}/book` - Atomic booking transaction preventing double-allocation
- `GET /api/v1/bookings` - List bookings by customer or sales executive
- `GET /api/v1/sales/analytics` - Revenue and inventory velocity metrics

### 2.4 AI Home Design Studio
- `POST /api/v1/ai-studio/extract` - Natural-language parsing into structured specs
- `POST /api/v1/ai-studio/generate` - Concept architectural rendering generator
- `GET /api/v1/ai-studio/projects/{project_id}/versions` - Versioned revision history
- `POST /api/v1/ai-studio/versions/{version_id}/select` - Client mark as approved concept
- `POST /api/v1/ai-studio/versions/{version_id}/send-to-builder` - Package into builder requirement packet

### 2.5 Material Catalog & Interior Customization
- `GET /api/v1/materials` - Catalog filtered by category (Flooring, Paints, Lighting, Kitchen)
- `POST /api/v1/customizations` - Save room-specific finishes, product codes, and quantity specs
- `GET /api/v1/customizations/{design_project_id}` - Fetch active customization sheet

### 2.6 Builder Quotation Engine
- `GET /api/v1/quotations/requests` - Builder incoming client project design packets
- `POST /api/v1/quotations` - Create itemized breakdown (Civil, MEP, Finishes, Milestones)
- `GET /api/v1/quotations/{quotation_id}` - Detailed quotation with revisions
- `POST /api/v1/quotations/{quotation_id}/approve` - Client official approval & contract generation
- `POST /api/v1/quotations/{quotation_id}/revisions` - Negotiation change requests

### 2.7 Construction Tracking & Milestones
- `GET /api/v1/construction/projects/{project_id}` - Full lifecycle tracker with weighted progress
- `PATCH /api/v1/construction/milestones/{milestone_id}` - Update progress & status
- `POST /api/v1/construction/milestones/{milestone_id}/evidence` - Site photo/video upload with geolocation
- `GET /api/v1/construction/milestones/{milestone_id}/evidence` - Milestone media gallery

### 2.8 Design vs Reality AI Verification
- `POST /api/v1/verification/compare` - Run side-by-side computer vision / AI analysis between approved design and site photo
- `POST /api/v1/verification/inspections` - Submit official inspection findings & checklist
- `POST /api/v1/verification/correction-requests` - Flag discrepancy and assign rework ticket

### 2.9 Messaging & Notifications
- `GET /api/v1/messages/{channel_id}` - Historic chat thread
- `POST /api/v1/messages` - Send message with attachments
- `WS /api/v1/ws/{user_id}` - Real-time WebSocket event bus (status updates, chat, alerts)
