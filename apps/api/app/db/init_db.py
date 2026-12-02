import os
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from app.db.session import engine, Base
from app.core.security import get_password_hash
from app.models.entities import (
    Organization, User, OrganizationMember,
    Venture, Plot, MaterialCatalog,
    DesignProject, DesignVersion, GeneratedImage,
    BuilderRequest, Quotation, QuotationItem,
    ConstructionProject, ConstructionMilestone, SiteEvidence,
    Message, Notification
)

def init_db(db: Session):
    Base.metadata.create_all(bind=engine)

    # Check if database already has sample data
    if db.query(Organization).first():
        return

    print("Seeding PlotSphere AI 360 database with enterprise real estate data...")

    # 1. Organizations
    org = Organization(
        id="org_plotsphere_prime",
        name="Telangana Prime Developers & Estates",
        slug="telangana-prime",
        tier="ENTERPRISE"
    )
    db.add(org)
    db.commit()

    # 2. Users (7 personas with deterministic credentials)
    users_data = [
        {"id": "usr_owner", "email": "owner@plotsphere.com", "name": "C. Srinivas Rao", "role": "OWNER", "phone": "+91 98850 12345"},
        {"id": "usr_client", "email": "client@plotsphere.com", "name": "K. Vikram & Ananya Reddy", "role": "CLIENT", "phone": "+91 98490 23456"},
        {"id": "usr_builder", "email": "builder@plotsphere.com", "name": "C. Venkatesh Rao (Sri Balaji Mega Infra)", "role": "BUILDER", "phone": "+91 94401 88992"},
        {"id": "usr_architect", "email": "architect@plotsphere.com", "name": "Ananya Sharma, IIA", "role": "ARCHITECT", "phone": "+91 99490 67890"},
        {"id": "usr_engineer", "email": "engineer@plotsphere.com", "name": "Kavita Reddy, M.Tech", "role": "SITE_ENGINEER", "phone": "+91 94901 23456"},
        {"id": "usr_sales", "email": "sales@plotsphere.com", "name": "P. Rajesh Kumar", "role": "SALES_EXEC", "phone": "+91 98480 11223"},
        {"id": "usr_admin", "email": "admin@plotsphere.com", "name": "K. Ramanathan (Telangana Real Estate Authority)", "role": "SUPER_ADMIN", "phone": "+91 94400 99887"}
    ]

    for u in users_data:
        default_pwd = os.getenv(f"SEED_{u['role']}_PASSWORD", "PlotSphere#2026Secure!")
        if u["role"] == "CLIENT":
            default_pwd = os.getenv("SEED_CLIENT_PASSWORD", "PlotSphere#2026Client!")
        elif u["role"] == "BUILDER":
            default_pwd = os.getenv("SEED_BUILDER_PASSWORD", "PlotSphere#2026Builder!")
        elif u["role"] in ["ADMIN", "SUPER_ADMIN"]:
            default_pwd = os.getenv("SEED_ADMIN_PASSWORD", "PlotSphere#2026Admin!")

        user = User(
            id=u["id"],
            email=u["email"],
            hashed_password=get_password_hash(default_pwd),
            full_name=u["name"],
            phone=u["phone"],
            system_role=u["role"],
            avatar_url=f"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80"
        )
        db.add(user)
        
        member = OrganizationMember(
            organization_id=org.id,
            user_id=u["id"],
            role=u["role"]
        )
        db.add(member)
    db.commit()

    # 3. Ventures
    venture1 = Venture(
        id="vnt_celestial_greens",
        organization_id=org.id,
        name="Aura Celestial Greens",
        slug="aura-celestial-greens",
        location="Highland Hills Ridge, Austin Foothills",
        city="Austin",
        state="TX",
        total_area_acres=45.5,
        total_plots=24,
        available_plots=14,
        status="ACTIVE",
        master_layout_url="https://images.unsplash.com/photo-1524813686514-a57563d77d66?auto=format&fit=crop&w=1600&q=80",
        description="Exclusive 45-acre master-planned residential sanctuary featuring underground utilities, smart solar microgrid, 60-foot wide tree-lined boulevards, and panoramic hill country vistas."
    )
    
    venture2 = Venture(
        id="vnt_monarch_reserve",
        organization_id=org.id,
        name="The Monarch Reserve Estates",
        slug="the-monarch-reserve-estates",
        location="Lake Geneva Waterfront Peninsula",
        city="Lake Geneva",
        state="WI",
        total_area_acres=88.0,
        total_plots=18,
        available_plots=9,
        status="ACTIVE",
        master_layout_url="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=80",
        description="Ultra-luxury gated lakeside estate parcels with private deep-water boat slips, organic clubhouse vineyards, and round-the-clock biometric security."
    )
    db.add(venture1)
    db.add(venture2)
    db.commit()

    # 4. Plots with interactive layout coordinates
    facings = ["NORTH", "EAST", "NORTH_EAST", "WEST", "SOUTH"]
    plots_data = []
    
    # 12 detailed plots for Venture 1 in a 4x3 grid layout
    for i in range(1, 13):
        row = (i - 1) // 4
        col = (i - 1) % 4
        status = "AVAILABLE"
        if i in [2, 7]:
            status = "RESERVED"
        elif i in [4, 9, 11]:
            status = "SOLD"
            
        area = 300.0 + (i * 25.0)
        price_per_yd = 450.0 + (i * 15.0)
        
        # Coordinates for SVG layout render
        bx = 80 + (col * 140)
        by = 80 + (row * 120)
        w = 120
        h = 100
        
        plot = Plot(
            id=f"plt_cg_{i:02d}",
            venture_id=venture1.id,
            plot_number=f"Plot #{i:02d}",
            area_sq_yards=area,
            dimension_length=round((area * 9 / 40), 1),
            dimension_width=40.0,
            facing=facings[i % len(facings)],
            road_width_ft=60.0 if col == 0 else 40.0,
            price_per_sq_yard=price_per_yd,
            total_price=round(area * price_per_yd, 2),
            status=status,
            boundary_coordinates=[
                {"x": bx, "y": by},
                {"x": bx + w, "y": by},
                {"x": bx + w, "y": by + h},
                {"x": bx, "y": by + h}
            ],
            features=["Corner Plot" if col == 0 else "Park Facing", "Underground 3-Phase Power", "High-Speed Fiber"]
        )
        db.add(plot)
    db.commit()

    # 5. Material Catalog
    materials = [
        {"cat": "WALL_PAINT", "name": "Asian Paints Royale Luxury Velvet - Champagne Beige", "code": "AP-ROY-0814", "cost": 4.50, "unit": "SQ_FT", "color": "#F2E8D5", "spec": {"finish": "Soft Matte Silk", "voc": "<5g/L"}},
        {"cat": "WALL_PAINT", "name": "Sherwin Williams Emerald Designer - Alabaster White", "code": "SW-EMD-7008", "cost": 5.20, "unit": "SQ_FT", "color": "#F7F6F2", "spec": {"finish": "Interior Velvet", "washability": "Class 1"}},
        {"cat": "FLOORING", "name": "Imported Italian White Statuario Marble Slab", "code": "MRB-STAT-01", "cost": 28.00, "unit": "SQ_FT", "color": "#F8F9FA", "spec": {"thickness": "20mm", "origin": "Carrara, Italy"}},
        {"cat": "FLOORING", "name": "Natural White Calacatta Gold Marble", "code": "MRB-CALA-02", "cost": 32.50, "unit": "SQ_FT", "color": "#F3EFE6", "spec": {"thickness": "20mm", "veining": "Warm Gold & Grey"}},
        {"cat": "FLOORING", "name": "Engineered European Oak Herringbone Hardwood", "code": "WOD-OAK-08", "cost": 18.50, "unit": "SQ_FT", "color": "#C4A482", "spec": {"wear_layer": "4mm", "finish": "UV Matte Lacquer"}},
        {"cat": "FALSE_CEILING", "name": "Saint-Gobain Gyproc Acoustic Perimeter Cove Profile", "code": "GYP-COVE-30", "cost": 9.50, "unit": "SQ_FT", "color": "#FFFFFF", "spec": {"fire_rating": "2 Hours", "drop": "3 inches"}},
        {"cat": "LIGHTING", "name": "Flos Noctambule Contemporary Glass Chandelier System", "code": "LGT-FLOS-09", "cost": 4200.00, "unit": "UNIT", "color": "#D4AF37", "spec": {"lumens": "6500lm", "color_temp": "2700K Warm Dim"}},
        {"cat": "LIGHTING", "name": "Modular Architectural Magnetic Track Spotlight Line", "code": "LGT-TRK-48V", "cost": 65.00, "unit": "RUNNING_FT", "color": "#1F2937", "spec": {"voltage": "48V Low Voltage", "cri": "Ra > 95"}},
        {"cat": "MODULAR_KITCHEN", "name": "German Matte Anthracite Handleless Cabinet System", "code": "KTC-GER-ANT", "cost": 28500.00, "unit": "PACKAGE", "color": "#262626", "spec": {"hardware": "Blum Legrabox", "coating": "Anti-fingerprint thermal foil"}},
        {"cat": "COUNTERTOP", "name": "Silestone Eternal Calacatta Gold Jumbo Quartz", "code": "STN-SIL-GOLD", "cost": 55.00, "unit": "SQ_FT", "color": "#F5F5F0", "spec": {"stain_resistance": "Non-porous N-Boost", "warranty": "25 Years"}}
    ]

    for m in materials:
        mat = MaterialCatalog(
            category=m["cat"],
            name=m["name"],
            product_code=m["code"],
            manufacturer="PlotSphere Certified Architectural Partners",
            specifications=m["spec"],
            unit_cost=m["cost"],
            unit_type=m["unit"],
            preview_color=m["color"],
            texture_url="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80"
        )
        db.add(mat)
    db.commit()

    # 6. Seed AI Design Project & Concept for K. Vikram Reddy (Client)
    project = DesignProject(
        id="prj_vance_residence",
        organization_id=org.id,
        client_id="usr_client",
        plot_id="plt_cg_01",
        project_title="Reddy Contemporary Eco-Villa",
        status="APPROVED_BY_CLIENT"
    )
    db.add(project)
    db.commit()

    sample_prompt = (
        "I want a modern duplex house with a double-height living room extending from the ground floor "
        "toward the first-floor ceiling, a large luxury chandelier, glass staircase railing, white marble flooring, "
        "beige walls, and a modular kitchen."
    )

    design_version = DesignVersion(
        id="ver_vance_v1",
        design_project_id=project.id,
        version_number=1,
        user_prompt=sample_prompt,
        extracted_specifications={
            "property_type": "DUPLEX",
            "floors": 2,
            "bedrooms": 4,
            "bathrooms": 4,
            "living_room_style": "Double-Height Grand Living Lounge",
            "double_height_living": True,
            "chandelier_preference": "Large Contemporary Crystal Chandelier",
            "staircase_style": "Frameless Tempered Glass Railing",
            "flooring_material": "White Statuario Italian Marble",
            "wall_color_scheme": "Champagne Beige & Warm Greige",
            "kitchen_style": "German Handleless Matte Modular Kitchen with Quartz Island",
            "features": [
                "Double-Height Glass Curtain Wall",
                "Frameless Tempered Glass Railing",
                "White Statuario Italian Marble",
                "Smart Ambient Lighting (3000K Warm White)",
                "German Handleless Matte Modular Kitchen with Quartz Island"
            ]
        },
        concept_summary="Exclusive 3,450 sq.ft contemporary duplex residence highlighting a dramatic 21-foot double-height central atrium, floating cantilevered glass staircase, and bookmatched Statuario marble.",
        is_client_selected=True
    )
    db.add(design_version)
    db.commit()

    # Seed images for version 1
    perspectives = [
        {"persp": "EXTERIOR_FRONT", "url": "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80", "prompt": "Modern luxury duplex exterior with floor-to-ceiling glass and champagne trim"},
        {"persp": "DOUBLE_HEIGHT_LIVING", "url": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=80", "prompt": "Double height living room with crystal chandelier, glass railing and Statuario marble"},
        {"persp": "MODULAR_KITCHEN", "url": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1600&q=80", "prompt": "German handleless modular kitchen with Calacatta quartz waterfall island"},
        {"persp": "MASTER_SUITE", "url": "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1600&q=80", "prompt": "Master bedroom suite with fluted oak wood paneling and private terrace"}
    ]
    for p in perspectives:
        img = GeneratedImage(
            design_version_id=design_version.id,
            image_url=p["url"],
            prompt_used=p["prompt"],
            perspective=p["persp"],
            is_concept_visualization=True
        )
        db.add(img)
    db.commit()

    # 7. Builder Request & Quotation
    req = BuilderRequest(
        id="breq_vance_01",
        client_id="usr_client",
        builder_id="usr_builder",
        design_version_id=design_version.id,
        plot_id="plt_cg_01",
        status="ACCEPTED",
        requirements_brief={
            "built_up_area_sq_ft": 3450.0,
            "target_style": "Modern Luxury Duplex",
            "finishes": "Italian Statuario Marble + German Modular Kitchen"
        },
        target_budget=320000.0,
        expected_handover_date=datetime.now(timezone.utc) + timedelta(days=240)
    )
    db.add(req)
    db.commit()

    quotation = Quotation(
        id="qtn_vance_01",
        builder_request_id=req.id,
        builder_id="usr_builder",
        version_number=1,
        subtotal_civil=3846750.0,
        subtotal_mep=1811250.0,
        subtotal_finishes=2933900.0,
        subtotal_labor=948750.0,
        contingency_percentage=5.0,
        taxes=1717314.0,
        total_amount=11735000.0,
        status="APPROVED",
        notes="Official contracted quotation for Reddy Residence (INR). Validated by Sri Balaji Mega Infra."
    )
    db.add(quotation)
    db.commit()

    q_items = [
        {"cat": "CIVIL", "desc": "Substructure Isolated Footings & M25 Grade RCC Columns", "qty": 3450, "unit": "SQ_FT", "rate": 650.0, "amt": 2242500.0},
        {"cat": "CIVIL", "desc": "Double-Height Superstructure Framing & AAC Thermal Blockwork", "qty": 3450, "unit": "SQ_FT", "rate": 465.0, "amt": 1604250.0},
        {"cat": "ELECTRICAL", "desc": "FRLS Concealed Copper Wiring & Schneider Automated Panels", "qty": 3450, "unit": "SQ_FT", "rate": 280.0, "amt": 966000.0},
        {"cat": "PLUMBING", "desc": "Multi-layer CPVC Sanitary, Diverters & Solar Inlets", "qty": 3450, "unit": "SQ_FT", "rate": 245.0, "amt": 845250.0},
        {"cat": "FLOORING", "desc": "Imported White Statuario Italian Marble Mirror Polished", "qty": 3450, "unit": "SQ_FT", "rate": 480.0, "amt": 1656000.0},
        {"cat": "PAINTING", "desc": "Three-Coat Royale Luxury Acrylic Emulsion & Textured Accents", "qty": 9660, "unit": "SQ_FT", "rate": 65.0, "amt": 627900.0},
        {"cat": "KITCHEN", "desc": "German Handleless Modular Kitchen & Quartz Waterfall Island", "qty": 1, "unit": "PACKAGE", "rate": 650000.0, "amt": 650000.0},
        {"cat": "LABOR", "desc": "Master Craftsman Framing, Formwork & Health & Safety Oversight", "qty": 3450, "unit": "SQ_FT", "rate": 275.0, "amt": 948750.0}
    ]
    for qi in q_items:
        db.add(QuotationItem(
            quotation_id=quotation.id,
            category=qi["cat"],
            item_description=qi["desc"],
            quantity=qi["qty"],
            unit=qi["unit"],
            unit_rate=qi["rate"],
            amount=qi["amt"]
        ))
    db.commit()

    # 8. Construction Project & Weighted Milestones
    constr = ConstructionProject(
        id="cprj_vance_01",
        organization_id=org.id,
        client_id="usr_client",
        builder_id="usr_builder",
        site_engineer_id="usr_engineer",
        plot_id="plt_cg_01",
        approved_quotation_id=quotation.id,
        project_title="Reddy Villa Construction - Plot #01",
        start_date=datetime.now(timezone.utc) - timedelta(days=60),
        target_handover_date=datetime.now(timezone.utc) + timedelta(days=180),
        overall_progress_percentage=48.5,
        status="IN_PROGRESS"
    )
    db.add(constr)
    db.commit()

    # The 12 standard milestones with weighted progress
    milestone_specs = [
        {"name": "Site Survey, Excavation & Anti-Termite Treatment", "weight": 6.0, "prog": 100.0, "status": "COMPLETED"},
        {"name": "Substructure Footing & Plinth Beam Casting", "weight": 9.0, "prog": 100.0, "status": "COMPLETED"},
        {"name": "Ground Floor RCC Columns & Double-Height Slab", "weight": 12.0, "prog": 100.0, "status": "COMPLETED"},
        {"name": "First Floor Columns, Cantilevered Beams & Roof Slab", "weight": 11.0, "prog": 100.0, "status": "COMPLETED"},
        {"name": "AAC Blockwork, Lintels & Structural Parapets", "weight": 8.0, "prog": 100.0, "status": "COMPLETED"},
        {"name": "Concealed Plumbing & Electrical Conduits Rough-In", "weight": 9.0, "prog": 90.0, "status": "IN_PROGRESS"},
        {"name": "Internal Plastering & Subfloor Screed Leveling", "weight": 8.0, "prog": 80.0, "status": "IN_PROGRESS"},
        {"name": "White Statuario Italian Marble Laying & Polish", "weight": 10.0, "prog": 45.0, "status": "VERIFICATION_PENDING"},
        {"name": "False Ceiling Gyproc Framing & Cove Channels", "weight": 7.0, "prog": 20.0, "status": "IN_PROGRESS"},
        {"name": "Designer Modular Kitchen & Quartz Countertop Fitting", "weight": 8.0, "prog": 0.0, "status": "UPCOMING"},
        {"name": "Three-Coat Royale Paint & Glass Stair Railings", "weight": 7.0, "prog": 0.0, "status": "UPCOMING"},
        {"name": "Final Snag Rectification, Fixture Testing & Handover", "weight": 5.0, "prog": 0.0, "status": "UPCOMING"}
    ]

    for idx, ms in enumerate(milestone_specs, start=1):
        m_obj = ConstructionMilestone(
            id=f"cms_vance_{idx:02d}",
            construction_project_id=constr.id,
            milestone_name=ms["name"],
            sequence_order=idx,
            weight_percentage=ms["weight"],
            progress_percentage=ms["prog"],
            status=ms["status"],
            start_date=datetime.now(timezone.utc) - timedelta(days=60 - (idx * 5)),
            target_completion_date=datetime.now(timezone.utc) + timedelta(days=(idx * 15))
        )
        db.add(m_obj)
    db.commit()

    # Seed Site Evidence for Milestone 8 (Flooring) for Design vs Reality Verification demo
    ev1 = SiteEvidence(
        milestone_id="cms_vance_08",
        uploader_id="usr_engineer",
        media_url="https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1600&q=80",
        media_type="IMAGE",
        room_tag="Living Room",
        caption="Statuario marble laying verified. Bookmatch alignment matches drawing specs."
    )
    db.add(ev1)

    # 9. Persistent Conversation Thread between Client and Builder
    messages = [
        {"sender": "usr_client", "recip": "usr_builder", "msg": "Namaskaram Venkatesh garu! We just approved the quotation for our villa on Plot #01. Can you confirm the delivery timeline for the Italian Statuario marble?"},
        {"sender": "usr_builder", "recip": "usr_client", "msg": "Namaste Vikram garu! Congratulations. The marble batch has arrived and is currently staged in our facility. Cutting begins on Monday."},
        {"sender": "usr_client", "recip": "usr_builder", "msg": "Fantastic! Please ensure the living room slab gets moisture tested prior to laying."},
        {"sender": "usr_builder", "recip": "usr_client", "msg": "Absolutely. Engineer Kavita has already scheduled the digital moisture test. We will upload the photographic inspection certificate to your dashboard tracker."}
    ]
    for m in messages:
        db.add(Message(
            conversation_channel_id="chan_vance_builder",
            sender_id=m["sender"],
            recipient_id=m["recip"],
            content=m["msg"],
            is_read=True
        ))
    db.commit()

    print("PlotSphere AI 360 database successfully seeded.")
