from typing import Dict, Any, List

class EstimationAgent:
    """
    Generates industry-standard, fully itemized construction quotations
    derived from architectural dimensions, property type, and selected finishes.
    """

    def generate_detailed_quotation(
        self,
        built_up_area_sq_ft: float = 3450.0,
        quality_tier: str = "PREMIUM_LUXURY",
        customizations: List[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        
        # Base unit rates per sq ft
        rate_civil = 28.50 # Excavation, footing, RCC columns, beams, slab
        rate_brick_plaster = 14.20
        rate_electrical = 12.80 # Conduiting, wiring, modular switches, distribution boards
        rate_plumbing = 11.50 # CPVC pipes, drainage, sanitary fixtures
        rate_flooring = 24.00 # Italian marble & precision laying
        rate_painting = 8.50 # High-grade acrylic emulsion, primer, putty
        rate_false_ceiling = 9.20 # Gypsum board, perimeter cove profiles
        rate_kitchen = 45.00 # Modular cabinets, quartz countertops, hardware (calculated on footprint)
        rate_doors_windows = 18.00 # UPVC / anodized aluminum double glazing
        rate_labor = 26.00 # Specialized masons, bar benders, carpenters
        
        items = [
            # Civil & Foundation
            {
                "category": "CIVIL",
                "item_description": "Substructure Excavation, Isolated RCC Footings & Grade Beams (M25 grade concrete with Fe550 TMT rebar)",
                "quantity": built_up_area_sq_ft,
                "unit": "SQ_FT",
                "unit_rate": rate_civil,
                "amount": round(built_up_area_sq_ft * rate_civil, 2),
                "notes": "Engineered for G+1 duplex structural load with 2.5 safety factor"
            },
            {
                "category": "CIVIL",
                "item_description": "Superstructure RCC Columns, Slabs, and High-Strength Autoclaved Aerated Concrete (AAC) Blockwork",
                "quantity": built_up_area_sq_ft,
                "unit": "SQ_FT",
                "unit_rate": rate_brick_plaster,
                "amount": round(built_up_area_sq_ft * rate_brick_plaster, 2),
                "notes": "Thermal insulating AAC blocks with polymer-modified adhesive"
            },
            # Electrical & MEP
            {
                "category": "ELECTRICAL",
                "item_description": "Concealed Fire-Resistant FRLS Copper Wiring, Schneider Modular Switches, Sub-Panels & EV Charger Conduits",
                "quantity": built_up_area_sq_ft,
                "unit": "SQ_FT",
                "unit_rate": rate_electrical,
                "amount": round(built_up_area_sq_ft * rate_electrical, 2),
                "notes": "Includes surge protection and individual RCBO breakers"
            },
            # Plumbing & Sanitary
            {
                "category": "PLUMBING",
                "item_description": "Multi-Layer CPVC/UPVC Piping, Dual Flushing Cisterns, Concealed Diverters & Solar Water Heater Inlets",
                "quantity": built_up_area_sq_ft,
                "unit": "SQ_FT",
                "unit_rate": rate_plumbing,
                "amount": round(built_up_area_sq_ft * rate_plumbing, 2),
                "notes": "Pressure-tested at 10 bar for 48 hours"
            },
            # Flooring & Finishes
            {
                "category": "FLOORING",
                "item_description": "Imported White Statuario Italian Marble (Lounge & Dining) + Engineered Oak Hardwood (Master Suite)",
                "quantity": built_up_area_sq_ft,
                "unit": "SQ_FT",
                "unit_rate": rate_flooring,
                "amount": round(built_up_area_sq_ft * rate_flooring, 2),
                "notes": "Mirror-finish diamond polishing included"
            },
            # Painting & Wall Treatments
            {
                "category": "PAINTING",
                "item_description": "Three-Coat Architectural Acrylic Emulsion with Anti-Fungal Primer and Texture Accent Walls",
                "quantity": built_up_area_sq_ft * 2.8, # Wall surface multiplier
                "unit": "SQ_FT",
                "unit_rate": rate_painting,
                "amount": round(built_up_area_sq_ft * 2.8 * rate_painting, 2),
                "notes": "Low-VOC washable luxury matte finish (Asian Paints Royale / Sherwin Williams)"
            },
            # False Ceiling
            {
                "category": "CEILING",
                "item_description": "Designer Gypsum False Ceiling with Double-Height Perimeter Cove Lighting Profiles",
                "quantity": built_up_area_sq_ft * 0.85,
                "unit": "SQ_FT",
                "unit_rate": rate_false_ceiling,
                "amount": round(built_up_area_sq_ft * 0.85 * rate_false_ceiling, 2),
                "notes": "Reinforced suspension frame with anti-rust galvanized channels"
            },
            # Modular Kitchen
            {
                "category": "KITCHEN",
                "item_description": "Custom German Acrylic Handleless Modular Kitchen Cabinets with Blum Soft-Close Dampers & Calacatta Quartz Countertop",
                "quantity": 1.0,
                "unit": "PACKAGE",
                "unit_rate": 38500.0,
                "amount": 38500.0,
                "notes": "Complete factory fabricated with 10-year warranty"
            },
            # Doors & Windows
            {
                "category": "CIVIL",
                "item_description": "Double-Glazed Thermal-Break Heavy Aluminum Sliding Windows & 8ft Teakwood Pivot Main Door",
                "quantity": built_up_area_sq_ft,
                "unit": "SQ_FT",
                "unit_rate": rate_doors_windows,
                "amount": round(built_up_area_sq_ft * rate_doors_windows, 2),
                "notes": "Toughened acoustic safety glass (6mm + 12mm Argon + 6mm)"
            },
            # Specialized Skilled Labor
            {
                "category": "LABOR",
                "item_description": "Master Craftsman Site Labor, Structural Formwork, Supervision, Health & Safety Compliance",
                "quantity": built_up_area_sq_ft,
                "unit": "SQ_FT",
                "unit_rate": rate_labor,
                "amount": round(built_up_area_sq_ft * rate_labor, 2),
                "notes": "Dedicated project manager and on-site certified safety officer"
            }
        ]
        
        # Subtotals by category
        subtotal_civil = sum(i["amount"] for i in items if i["category"] == "CIVIL")
        subtotal_mep = sum(i["amount"] for i in items if i["category"] in ["ELECTRICAL", "PLUMBING"])
        subtotal_finishes = sum(i["amount"] for i in items if i["category"] in ["FLOORING", "PAINTING", "CEILING", "KITCHEN"])
        subtotal_labor = sum(i["amount"] for i in items if i["category"] == "LABOR")
        
        net_subtotal = subtotal_civil + subtotal_mep + subtotal_finishes + subtotal_labor
        contingency = round(net_subtotal * 0.05, 2) # 5% buffer
        taxes = round((net_subtotal + contingency) * 0.08, 2) # 8% VAT / GST
        total_amount = round(net_subtotal + contingency + taxes, 2)
        
        # Define milestone draw schedule
        milestones = [
            {"milestone": "Foundation & Plinth Completion", "percentage": 15.0, "amount": round(total_amount * 0.15, 2)},
            {"milestone": "Ground & First Floor RCC Slab Cast", "percentage": 25.0, "amount": round(total_amount * 0.25, 2)},
            {"milestone": "Brickwork & Conduit Rough-Ins", "percentage": 15.0, "amount": round(total_amount * 0.15, 2)},
            {"milestone": "Flooring, Plaster & False Ceiling", "percentage": 20.0, "amount": round(total_amount * 0.20, 2)},
            {"milestone": "Modular Kitchen & Interior Finishes", "percentage": 15.0, "amount": round(total_amount * 0.15, 2)},
            {"milestone": "Final Handover, Snag Rectification & Deed", "percentage": 10.0, "amount": round(total_amount * 0.10, 2)}
        ]

        return {
            "subtotal_civil": subtotal_civil,
            "subtotal_mep": subtotal_mep,
            "subtotal_finishes": subtotal_finishes,
            "subtotal_labor": subtotal_labor,
            "contingency_percentage": 5.0,
            "contingency_amount": contingency,
            "taxes": taxes,
            "total_amount": total_amount,
            "items": items,
            "milestone_schedule": milestones
        }

estimation_agent = EstimationAgent()
