# PlotSphere AI 360 - Architecture Specification

## 1. System Overview

**PlotSphere AI 360** is an enterprise-grade, multi-tenant B2B Real Estate, AI-Powered Architectural Design Studio, and Construction Management SaaS Platform.

The platform unifies the end-to-end property lifecycle across 7 core personas:
1. **Super Admin**: Platform tenancy, subscriptions, global audit logs, health monitoring.
2. **Real Estate Owner / Developer**: Venture portfolio, interactive master layouts, plot inventory, customer sales & financial analytics.
3. **Property Buyer / Client**: Interactive exploration, AI conceptual architectural generation, 3D interior customization, builder quotation approvals, construction timeline verification, persistent messaging.
4. **Builder / General Contractor**: Client request intake, itemized structural & finishing quotation engine, task delegation, milestone progress, site evidence uploads.
5. **Architect / Interior Designer**: Review and technical validation of AI concepts, approved CAD/BIM drawing uploads, structural feasibility checks.
6. **Site Engineer / Quality Inspector**: Milestone checklists, photographic & video site evidence capture, dimensional recording, AI-assisted design-vs-reality discrepancy review.
7. **Sales Executive**: Venture leads, plot booking locks, double-booking concurrency management, reservation workflows.

---

## 2. End-to-End Workflow Pipeline

```
[1. Venture Masterplan]
       │
       ▼
[2. Interactive Plot Selection] ──► (Concurrency-Safe Booking Engine)
       │
       ▼
[3. AI Home Design Studio] ───────► (Structured Extraction + Multimodal Concept Generation)
       │
       ▼
[4. 3D Interior Customization] ───► (Material/Finish Specifications & Pricing)
       │
       ▼
[5. Builder Request Intake] ──────► (Persisted Specifications & Contextual Messaging)
       │
       ▼
[6. Itemized Builder Quotation] ──► (Civil, Structural, MEP, Finishes & Milestone Schedule)
       │
       ▼
[7. Client Cost & Design Approval] 
       │
       ▼
[8. Construction Milestone Tracking] (Weighted Milestones + Photo/Video Evidence)
       │
       ▼
[9. AI-Assisted Design vs Reality] ─► (Side-by-Side Verification + Inspection Checklists)
       │
       ▼
[10. Verified Handover & Digital Deed]
```

---

## 3. Monorepo Architecture

```
plotsphere-ai-360/
├── apps/
│   ├── web/               # Next.js 14+ App Router, Tailwind CSS, Framer Motion, Three.js / R3F
│   └── api/               # FastAPI, SQLAlchemy 2.0, Alembic, Pydantic v2, WebSocket Hub
├── packages/
│   ├── design-tokens/     # Luxury Midnight & Champagne Gold Color Palettes, Typography, Spacing
│   └── shared-contracts/  # TypeScript interfaces mirroring Pydantic models
├── infra/
│   ├── docker/            # Production Dockerfiles, Nginx configurations
│   └── deployment/        # Helm charts, docker-compose orchestration
└── docs/                  # In-depth architectural & API specifications
```

---

## 4. Multi-Tenant Isolation & Security Model

1. **Tenant Segregation**:
   - Every organizational resource (`ventures`, `plots`, `properties`, `quotations`, `construction_projects`) is strictly bound to `organization_id`.
   - Backend queries enforce tenancy filters at the repository layer.
   - Cross-tenant data leakage is prevented via deterministic row-level authorization middleware.

2. **Role-Based Access Control (RBAC)**:
   - Granular permissions per role: `OWNER_ADMIN`, `BUILDER`, `ARCHITECT`, `SITE_ENGINEER`, `SALES_EXEC`, `CLIENT`.
   - Security tokens use cryptographically signed JWT with embedded claims: `user_id`, `org_id`, `role`, and session expiries.

3. **Concurrency-Safe Plot Booking**:
   - Plot reservations implement database-level transactional locks (`SELECT ... FOR UPDATE` or conditional atomic updates `status = 'AVAILABLE' -> 'RESERVED'`) to guarantee zero double bookings under concurrent transactions.

4. **Audit History & Compliance**:
   - Comprehensive `audit_logs` table tracking actor, action, entity type, entity ID, previous state, new state, and client metadata.
