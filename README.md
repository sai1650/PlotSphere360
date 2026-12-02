# PlotSphere AI 360

> **Premium AI-Powered B2B Real Estate, Architectural Design & Construction Management SaaS Platform**

---

## 1. System Overview

**PlotSphere AI 360** bridges the entire property lifecycle across 7 core personas:
1. **Real Estate Developer / Venture Owner**: Multi-venture portfolios, cadastral layouts, inventory velocity, and real-time revenue analytics.
2. **Property Buyer / Client**: Explore ventures, interactive plot selection with atomic reservation, AI architectural design generation, 3D spatial interior customization, and builder quotation approval.
3. **General Contractor / Builder**: Request intake, itemized Bill of Quantities (BOQ) generation across 8 construction categories, timeline estimation, and task management.
4. **Architect / Interior Designer**: AI concept validation, CAD/BIM drawing approval, and structural feasibility verification.
5. **Site Engineer & Quality Inspector**: Milestone checklists, photographic & video site evidence capture, and AI-assisted design-vs-reality discrepancy analysis.
6. **Sales Executive**: Lead nurturing, cadastral reservation locks, and sales performance tracking.
7. **Super Admin**: Multi-tenant organization isolation, subscription governance, and platform-wide audit logging.

---

## 2. Complete End-to-End Workflow Pipeline

```
[1. Venture Masterplan]
       │
       ▼
[2. Interactive Plot Selection] ──► (Concurrency-Safe Atomic Booking Engine)
       │
       ▼
[3. AI Home Design Studio] ───────► (Structured Token Extraction + Multimodal Concept Renders)
       │
       ▼
[4. 3D Spatial Customizer] ──────► (Material Codes, 21ft Clearance, Three.js Viewport)
       │
       ▼
[5. Builder Request Intake] ──────► (Requirements Packet & Persistent Collaboration Chat)
       │
       ▼
[6. Itemized Builder Quotation] ──► (Civil, Structural, MEP, Finishes & Milestone Draw Schedule)
       │
       ▼
[7. Client Cost & Design Approval] 
       │
       ▼
[8. Construction Project Tracking] (12 Weighted Milestones + Geotagged Site Evidence Gallery)
       │
       ▼
[9. AI-Assisted Design vs Reality] ─► (Side-by-Side Comparison + Certified Inspection Checklist)
       │
       ▼
[10. Verified Handover & Digital Deed]
```

---

## 3. Technology Stack

- **Frontend**:
  - Next.js 14 App Router, React 18, TypeScript
  - Tailwind CSS with deep midnight navy (`#0B0F19`), elegant charcoal (`#172038`), refined champagne gold (`#D4AF37`), and restrained AI violet (`#8B5CF6`)
  - Three.js WebGL 3D spatial interior viewport with dynamic illumination & material roughness
  - Recharts for financial sales velocity & cadastral inventory distribution
  - Lucide React icon system & Zustand reactive state management
- **Backend**:
  - Python 3.11+ / 3.13, FastAPI, SQLAlchemy 2.0, Alembic, Pydantic v2
  - SQLite (zero-config local dev) / PostgreSQL (production multi-tenant)
  - Concurrency-safe atomic database transactions for plot booking
  - WebSockets for live real-time site events and collaboration
- **AI Engine**:
  - Structured architectural requirement extractor (spatial volumes, chandeliers, glass railings, Statuario marble)
  - Contextual clarification inquiry generator
  - Multimodal concept visualization synthesizer (labeled with clear non-structural concept disclaimers)
  - Advisory computer-vision discrepancy comparison engine between approved CAD and site photos

---

## 4. Acceptance Journeys Implemented & Verified

### Journey A: Venture & Plot Management
- **Action**: Owner manages masterplan layout → Customer clicks parcel on interactive SVG cadastral map → Atomic booking transaction executes.
- **Verification**: Database concurrency lock guarantees zero double-booking under concurrent transactions. Full immutable entry logged in `audit_logs`.

### Journey B: AI Home Design Studio
- **Action**: Client enters natural language prompt:
  > *"I want a modern duplex house with a double-height living room extending from the ground floor toward the first-floor ceiling, a large luxury chandelier, glass staircase railing, white marble flooring, beige walls, and a modular kitchen."*
- **Verification**: AI extracts structured architectural parameters, poses targeted clarification questions regarding orientation and mezzanine bridges, renders 4 photorealistic perspectives, and generates a structured builder brief.

### Journey C: 3D Spatial Interior Customizer
- **Action**: Real-time Three.js WebGL scene renders 21ft double-height living room, floating cantilevered glass mezzanine railing, and interactive chandelier illumination.
- **Verification**: Dynamic wall paint swatches, marble vs oak flooring, and color temperature controls update live with zero lag.

### Journey D: Builder Quotation Engine
- **Action**: Builder receives client design packet → Generates itemized 8-category quotation (Civil, MEP, Statuario Marble, German Kitchen, Labor, Contingency, Taxes) → Client reviews and officially approves.
- **Verification**: Locks contracted cost ($491,832.00) and initializes construction milestone draws.

### Journey E: Construction Tracking & Design vs. Reality Verification
- **Action**: 12 sequential milestones with explicit mathematical weights summing to 100%. Site engineer uploads geotagged photo of living room marble slab.
- **Verification**: Side-by-side verification compares Approved AI Concept (LEFT) with On-Site Evidence (RIGHT). AI advisory engine computes 95.8% alignment score and Delta E color fidelity. Certified engineer completes checklist and issues approval.

### Journey F: Persistent Client-to-Builder Messaging
- **Action**: End-to-end audit-logged communication thread between Victoria Vance (Client) and Marcus Stone (Builder).
- **Verification**: Message delivery timestamps, read statuses, and PDF attachments persisted in database.

---

## 5. Local Setup & Execution Guide

### Prerequisites
- Node.js v20+ and pnpm
- Python 3.10+

### Option 1: One-Click Startup (PowerShell)
```powershell
./scripts/dev.ps1
```

### Option 2: Manual Terminal Execution

#### Terminal 1: FastAPI Backend
```powershell
cd plotsphere-ai-360/apps/api
python -m uvicorn app.main:app --reload --port 8000
```
- Interactive Swagger API Documentation: `http://localhost:8000/docs`
- Healthcheck: `http://localhost:8000/health`

#### Terminal 2: Next.js Frontend
```powershell
cd plotsphere-ai-360/apps/web
pnpm run dev
```
- Web Application: `http://localhost:3000`

### Option 3: Run Full Automated Verification Suite
```powershell
./scripts/test_all.ps1
```
