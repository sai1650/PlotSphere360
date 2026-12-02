# PlotSphere AI 360 - Editorial Architectural Design System

## 1. Brand Essence & Visual Language

PlotSphere AI 360 is an enterprise real estate and architectural construction SaaS. The visual system draws inspiration from high-end architectural monographs (El Croquis, Architectural Digest Pro), bespoke European property ateliers, and Swiss modernist design.

### Core Tenets:
- **Quiet Authority**: No neon glows, no gratuitous purple gradients, no gimmicky glass cards. Every element feels deliberate, permanent, and rooted in physical construction materials.
- **Architectural Material Palette**:
  - **Obsidian & Deep Charcoal**: `#0D0F11`, `#14171A`, `#1C2024` (anchoring foundations, steel frames, and graphite drafting tables).
  - **Warm Alabaster & Raw Linen**: `#F9F8F6`, `#F0ECE4`, `#E4DDD3` (gallery plinths, unbleached linen, and museum walls).
  - **Forest Green & Deep Pine**: `#14291F`, `#1C3D2E`, `#2B5842` (topographical landscape, cadastral open spaces, and sustainable living).
  - **Restrained Champagne & Bronzed Brass**: `#C5A565`, `#D4AF37`, `#8A7039` (hardware fittings, survey benchmarks, and certified seal marks).
- **Typography as Architecture**:
  - Serif Display: Cormorant Garamond / Playfair Display / Editorial Serif for grand venture headings and architectural provenance.
  - Sans Structural: Inter & Manrope with tabular numerals for cadastral dimensions, square yardage, coordinate data, and Bill of Quantities.
  - Technical Mono: JetBrains Mono for survey lot numbers, RERA IDs, and tolerance deviations.

---

## 2. Spatial Tokens & Layout Cadence

- **Grid System**: 12-column asymmetric layout with generous gutters (24px - 32px).
- **Border Treatments**: Crisp, hairline 1px structural borders (`rgba(255, 255, 255, 0.08)` and `rgba(197, 165, 101, 0.25)`). Zero diffuse neon drop shadows.
- **Elevations**: Subtle tonal stepping (Level 0: `#0D0F11`, Level 1: `#14171A`, Level 2: `#1C2024`, Level 3: `#24292F`).
- **Surface Texture**: Matte architectural finishes with zero artificial gloss or rainbow tints.

---

## 3. Screen Purpose Hierarchy

1. **Venture & Cadastral Registry**: Land exploration, high-resolution topographical overview, interactive cadastral plot boundaries with road setbacks and sun angles.
2. **AI Architectural Atelier**: A dedicated creative drafting workstation for client design briefs with spatial parameter extraction, material swatches, and certified elevation drawings.
3. **Spatial 3D Materializer**: WebGL spatial interior with double-height volume, natural light simulation, and exact physical material specifications.
4. **Itemized CSI MasterFormat Tender**: Construction BOQ with unit rates, milestone draw schedule, and client digital signature approval.
5. **Construction Execution Ledger**: Weighted engineering milestones with real geotagged photographic evidence.
6. **Design vs. Reality Forensic Verification**: Split slider comparison between approved architectural drawing and verified site photo.
7. **Executive Portfolio & Tenancy**: Enterprise developer financial velocity and inventory breakdown.
