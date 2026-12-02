import json
from app.db.session import SessionLocal
from app.models.entities import Venture, Plot, VentureMedia, Organization

db = SessionLocal()

try:
    org = db.query(Organization).first()
    if not org:
        org = Organization(id="org_plotsphere_prime", name="Apex Luxury Developers & Estates", slug="apex-luxury", tier="ENTERPRISE")
        db.add(org)
        db.commit()

    # 1. Venture Update
    v1 = db.query(Venture).filter(Venture.id == "vnt_celestial_greens").first()
    if not v1:
        v1 = Venture(id="vnt_celestial_greens", organization_id=org.id)
        db.add(v1)
    
    v1.name = "Aura Celestial Greens"
    v1.slug = "aura-celestial-greens"
    v1.location = "Shankarpally - Mokila Highway, Hyderabad West"
    v1.city = "Hyderabad"
    v1.state = "Telangana"
    v1.country = "India"
    v1.total_area_acres = 45.5
    v1.total_plots = 24
    v1.available_plots = 14
    v1.status = "ACTIVE"
    v1.master_layout_url = "/ventures/celestial-greens/layout-plan.png"
    v1.description = "Authentic 45.5-acre HMDA & TG-RERA approved plotted residential development in Mokila. Features surveyed open land parcels with boundary demarcation stones, 60ft tree-lined boulevards, 40ft internal avenues, underground utilities, and solar streetlights."
    v1.latitude = 17.4326
    v1.longitude = 78.1874
    v1.entrance_latitude = 17.4318
    v1.entrance_longitude = 78.1865
    v1.rera_number = "P02400004921"
    v1.landmarks = ["Mokila Hub (3.2 km)", "Neopolis Financial District (18 km)", "ICFAI University (6 km)"]
    db.commit()

    # 2. Seed Plots with Explicit Plot #42
    db.query(Plot).filter(Plot.venture_id == "vnt_celestial_greens").delete()

    plots_data = [
        {"id": "plt_cg_42", "num": "Plot #42", "area": 200, "rate": 25000, "facing": "EAST", "status": "AVAILABLE", "road": 40, "pano": "pano_cg_plot_42", "features": ["Demarcated Boundary Stones (P-42)", "40ft Blacktop Avenue Frontage", "Morning Sun Ingress", "Immediate Construction Clearance", "Underground Power & Fiber"]},
        {"id": "plt_cg_01", "num": "Plot #01", "area": 200, "rate": 25000, "facing": "EAST", "status": "AVAILABLE", "road": 60, "pano": "pano_cg_plot_01", "features": ["60ft Main Avenue Corner", "Boundary Stones (P-01)", "Prime Vastu Orientation"]},
        {"id": "plt_cg_02", "num": "Plot #02", "area": 240, "rate": 25000, "facing": "NORTH", "status": "RESERVED", "road": 40, "pano": None, "features": ["Boundary Stones (P-02)", "Adjacent to Green Park"]},
        {"id": "plt_cg_03", "num": "Plot #03", "area": 300, "rate": 28000, "facing": "NORTH_EAST", "status": "AVAILABLE", "road": 40, "pano": None, "features": ["Vastu Prime East Corner", "Double Road Frontage"]},
        {"id": "plt_cg_04", "num": "Plot #04", "area": 350, "rate": 28000, "facing": "WEST", "status": "SOLD", "road": 40, "pano": None, "features": ["Sunset View", "Green Hedge Buffer"]},
        {"id": "plt_cg_05", "num": "Plot #05", "area": 200, "rate": 25000, "facing": "EAST", "status": "AVAILABLE", "road": 40, "pano": None, "features": ["Quiet Cul-de-sac", "Near Central Avenue"]},
        {"id": "plt_cg_06", "num": "Plot #06", "area": 250, "rate": 26000, "facing": "NORTH", "status": "AVAILABLE", "road": 40, "pano": None, "features": ["Rectangular Demarcation", "Ready to Build"]},
        {"id": "plt_cg_07", "num": "Plot #07", "area": 300, "rate": 28000, "facing": "SOUTH", "status": "RESERVED", "road": 40, "pano": None, "features": ["Buffer Green Lawn Behind"]},
        {"id": "plt_cg_08", "num": "Plot #08", "area": 220, "rate": 25000, "facing": "EAST", "status": "AVAILABLE", "road": 40, "pano": None, "features": ["100% Level Red Soil", "Demarcated Corners"]},
        {"id": "plt_cg_09", "num": "Plot #09", "area": 400, "rate": 30000, "facing": "NORTH_EAST", "status": "SOLD", "road": 60, "pano": None, "features": ["Grand Corner Parcel", "60ft Boulevard"]},
        {"id": "plt_cg_10", "num": "Plot #10", "area": 200, "rate": 25000, "facing": "NORTH", "status": "AVAILABLE", "road": 40, "pano": None, "features": ["Near Children Park"]},
        {"id": "plt_cg_11", "num": "Plot #11", "area": 240, "rate": 25000, "facing": "WEST", "status": "SOLD", "road": 40, "pano": None, "features": ["Overlooking Tree Line"]},
        {"id": "plt_cg_12", "num": "Plot #12", "area": 280, "rate": 27000, "facing": "EAST", "status": "AVAILABLE", "road": 40, "pano": None, "features": ["Corner Boundary", "Unobstructed Vistas"]}
    ]

    base_lat, base_lng = 17.4326, 78.1874

    for idx, p in enumerate(plots_data):
        total = p["area"] * p["rate"]
        col = idx % 4
        row = idx // 4

        plat = base_lat + (row * 0.0003)
        plng = base_lng + (col * 0.0003)
        geo_poly = [
            {"lat": round(plat, 6), "lng": round(plng, 6)},
            {"lat": round(plat, 6), "lng": round(plng + 0.00025, 6)},
            {"lat": round(plat + 0.0002, 6), "lng": round(plng + 0.00025, 6)},
            {"lat": round(plat + 0.0002, 6), "lng": round(plng, 6)}
        ]

        plot = Plot(
            id=p["id"],
            venture_id="vnt_celestial_greens",
            plot_number=p["num"],
            area_sq_yards=float(p["area"]),
            dimension_length=round(p["area"] * 9 / 36, 1),
            dimension_width=36.0,
            facing=p["facing"],
            road_width_ft=float(p["road"]),
            price_per_sq_yard=float(p["rate"]),
            total_price=float(total),
            currency="INR",
            status=p["status"],
            panorama_id=p["pano"],
            features=p["features"],
            boundary_coordinates=[
                {"x": 80 + (col * 140), "y": 80 + (row * 120)},
                {"x": 200 + (col * 140), "y": 80 + (row * 120)},
                {"x": 200 + (col * 140), "y": 180 + (row * 120)},
                {"x": 80 + (col * 140), "y": 180 + (row * 120)}
            ],
            boundary_geo=geo_poly
        )
        db.add(plot)
    db.commit()

    # 3. Seed Realistic Media Items with True 360° Panoramas and Hotspots
    db.query(VentureMedia).filter(VentureMedia.venture_id == "vnt_celestial_greens").delete()

    media_items = [
        # --- 360° VIRTUAL WALKTHROUGH PANORAMAS ---
        {
            "id": "pano_cg_entrance",
            "venture_id": "vnt_celestial_greens",
            "plot_id": None,
            "title": "Venture Grand Entrance & 24/7 Security Gatehouse",
            "description": "True 360° equirectangular survey from entrance gate. Features monumental stone archway, automated boom barriers, security cabin, and 60ft tree-lined avenue connection.",
            "media_url": "/ventures/celestial-greens/pano_entrance.png",
            "thumbnail_url": "/ventures/celestial-greens/pano_entrance.png",
            "category": "ENTRANCE",
            "media_type": "PANORAMA_360",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 15, 2026",
            "source": "PlotSphere Geospatial 360 Team",
            "hotspots": [
                {"target_id": "pano_cg_junction", "label": "Walk to 60ft Central Avenue Junction →", "yaw": 25, "pitch": -4}
            ]
        },
        {
            "id": "pano_cg_junction",
            "venture_id": "vnt_celestial_greens",
            "plot_id": None,
            "title": "60ft Boulevard Alpha & 40ft Internal Avenue Cross-Junction",
            "description": "True 360° survey standing at central intersection. Demonstrates concrete kerbs, solar street lights, underground utility chambers, and direction signs to residential plots.",
            "media_url": "/ventures/celestial-greens/pano_main_junction.png",
            "thumbnail_url": "/ventures/celestial-greens/pano_main_junction.png",
            "category": "ROADS_INFRA",
            "media_type": "PANORAMA_360",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 15, 2026",
            "source": "PlotSphere Geospatial 360 Team",
            "hotspots": [
                {"target_id": "pano_cg_entrance", "label": "← Return to Main Entrance Gate", "yaw": 180, "pitch": -2},
                {"target_id": "pano_cg_plot_42", "label": "Walk into Plot #42 (200 sq. yd.) →", "yaw": 85, "pitch": -6},
                {"target_id": "pano_cg_plot_01", "label": "Walk to Plot #01 (Corner Parcel) →", "yaw": 275, "pitch": -5}
            ]
        },
        {
            "id": "pano_cg_plot_42",
            "venture_id": "vnt_celestial_greens",
            "plot_id": "plt_cg_42",
            "title": "Plot #42 — 360° On-Site Center Panorama",
            "description": "True 360° spherical panorama captured directly inside Plot #42. Look around to inspect the concrete boundary stone 'P-42', the 40ft blacktop road in front, and surrounding open leveled land.",
            "media_url": "/ventures/celestial-greens/pano_plot_42.png",
            "thumbnail_url": "/ventures/celestial-greens/pano_plot_42.png",
            "category": "SITE_PROGRESS",
            "media_type": "PANORAMA_360",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 15, 2026",
            "source": "Certified Field Survey (Kavita Reddy, PE)",
            "hotspots": [
                {"target_id": "pano_cg_junction", "label": "← Return to 40ft Avenue Junction", "yaw": 190, "pitch": -4}
            ]
        },
        {
            "id": "pano_cg_plot_01",
            "venture_id": "vnt_celestial_greens",
            "plot_id": "plt_cg_01",
            "title": "Plot #01 — 360° Corner Parcel Center Panorama",
            "description": "True 360° spherical panorama of Plot #01 corner parcel with dual road frontage and boundary stones.",
            "media_url": "/ventures/celestial-greens/pano_plot_01.png",
            "thumbnail_url": "/ventures/celestial-greens/pano_plot_01.png",
            "category": "SITE_PROGRESS",
            "media_type": "PANORAMA_360",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 15, 2026",
            "source": "Certified Field Survey",
            "hotspots": [
                {"target_id": "pano_cg_junction", "label": "← Return to Central Avenue", "yaw": 90, "pitch": -3}
            ]
        },

        # --- REAL GROUND & AERIAL FIELD PHOTOGRAPHY ---
        {
            "id": "med_cg_plot_42_ground",
            "venture_id": "vnt_celestial_greens",
            "plot_id": "plt_cg_42",
            "title": "Plot #42 Ground Photo — Boundary Stone P-42 & 40ft Road",
            "description": "Authentic on-site photograph of Plot #42 showing concrete boundary demarcation stone marked 'P-42', leveled red soil, 40ft avenue curbing, and solar streetlight.",
            "media_url": "/ventures/celestial-greens/plot-42-ground.png",
            "thumbnail_url": "/ventures/celestial-greens/plot-42-ground.png",
            "category": "SITE_PROGRESS",
            "media_type": "STANDARD_IMAGE",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 18, 2026",
            "source": "PlotSphere Authorized On-Site Verification",
            "hotspots": []
        },
        {
            "id": "med_cg_plot_01_ground",
            "venture_id": "vnt_celestial_greens",
            "plot_id": "plt_cg_01",
            "title": "Plot #01 Ground Photo — Corner Boundary Stone P-01",
            "description": "Ground photo of Plot #01 corner parcel showing boundary demarcation stone 'P-01' and 60ft main avenue curbing.",
            "media_url": "/ventures/celestial-greens/plot-01-ground.png",
            "thumbnail_url": "/ventures/celestial-greens/plot-01-ground.png",
            "category": "SITE_PROGRESS",
            "media_type": "STANDARD_IMAGE",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 18, 2026",
            "source": "PlotSphere Authorized On-Site Verification",
            "hotspots": []
        },
        {
            "id": "med_cg_entrance",
            "venture_id": "vnt_celestial_greens",
            "plot_id": None,
            "title": "Grand Archway Entrance & Security Gatehouse",
            "description": "60-foot monumental entrance portal with 24/7 RFID boom barriers, CCTV coverage, and visitor verification desk.",
            "media_url": "/ventures/celestial-greens/entrance.png",
            "thumbnail_url": "/ventures/celestial-greens/entrance.png",
            "category": "ENTRANCE",
            "media_type": "STANDARD_IMAGE",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Oct 15, 2026",
            "source": "PlotSphere Authorized On-Site Verification",
            "hotspots": []
        },
        {
            "id": "med_cg_drone",
            "venture_id": "vnt_celestial_greens",
            "plot_id": None,
            "title": "High-Altitude 4K Drone Aerial Panorama",
            "description": "45.5-acre boundary aerial mapping showing residential sectors, central green spine, and surrounding reserve forest buffer.",
            "media_url": "/ventures/celestial-greens/drone-aerial.png",
            "thumbnail_url": "/ventures/celestial-greens/drone-aerial.png",
            "category": "DRONE_AERIAL",
            "media_type": "STANDARD_IMAGE",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Oct 20, 2026",
            "source": "PlotSphere Geospatial Drone Team",
            "hotspots": []
        },
        {
            "id": "med_cg_roads",
            "venture_id": "vnt_celestial_greens",
            "plot_id": None,
            "title": "60ft Main Avenue & Underground Utility Corridors",
            "description": "Completed concrete avenues with concealed stormwater drainage channels, electric ducting, and LED street illumination.",
            "media_url": "/ventures/celestial-greens/roads-infra.png",
            "thumbnail_url": "/ventures/celestial-greens/roads-infra.png",
            "category": "ROADS_INFRA",
            "media_type": "STANDARD_IMAGE",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 02, 2026",
            "source": "Project Engineering Inspection",
            "hotspots": []
        },
        {
            "id": "med_cg_layout",
            "venture_id": "vnt_celestial_greens",
            "plot_id": None,
            "title": "DTCP & TG-RERA Approved Cadastral Master Layout",
            "description": "Official statutory layout blueprint detailing 24 plotted parcels, road hierarchy, open park reservations, and utility sub-stations.",
            "media_url": "/ventures/celestial-greens/layout-plan.png",
            "thumbnail_url": "/ventures/celestial-greens/layout-plan.png",
            "category": "LAYOUT_PLAN",
            "media_type": "STANDARD_IMAGE",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Sep 01, 2026",
            "source": "Telangana State RERA Registration File",
            "hotspots": []
        },
        {
            "id": "med_cg_progress",
            "venture_id": "vnt_celestial_greens",
            "plot_id": None,
            "title": "Sector 1 Curbstones & Stormwater Ducting Progress",
            "description": "On-site progress showing curbstone alignment and concrete curing along internal 40ft road.",
            "media_url": "/ventures/celestial-greens/site-progress.png",
            "thumbnail_url": "/ventures/celestial-greens/site-progress.png",
            "category": "SITE_PROGRESS",
            "media_type": "STANDARD_IMAGE",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 18, 2026",
            "source": "Site Engineer Daily Log",
            "hotspots": []
        },
        {
            "id": "med_cg_layout_aerial",
            "venture_id": "vnt_celestial_greens",
            "plot_id": None,
            "title": "4K Drone Survey — Surveyed Plots, Central Park & Blacktop Roads",
            "description": "High-resolution 4K aerial survey capturing the complete surveyed residential layout, demarcated sector boundaries, 40ft blacktop avenues, internal street lighting, and central landscaped circle.",
            "media_url": "/ventures/celestial-greens/drone-aerial-layout.jpg",
            "thumbnail_url": "/ventures/celestial-greens/drone-aerial-layout.jpg",
            "category": "DRONE_AERIAL",
            "media_type": "STANDARD_IMAGE",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 20, 2026",
            "source": "PlotSphere Geospatial Drone Team",
            "hotspots": []
        },
        {
            "id": "med_cg_sri_city_arch",
            "venture_id": "vnt_celestial_greens",
            "plot_id": None,
            "title": "Monumental Gated Portal & 24/7 Security Cabin with RFID Boom Barriers",
            "description": "Ground-level photograph of the grand gated entry archway featuring 24/7 security checkpoint, automated boom barrier, visitor registration kiosk, and 60ft tree-lined avenue connection.",
            "media_url": "/ventures/celestial-greens/venture-grand-entrance-arch.jpg",
            "thumbnail_url": "/ventures/celestial-greens/venture-grand-entrance-arch.jpg",
            "category": "ENTRANCE",
            "media_type": "STANDARD_IMAGE",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 20, 2026",
            "source": "On-Site Civil Engineering Inspection",
            "hotspots": []
        },
        {
            "id": "med_cg_boulevard_alpha",
            "venture_id": "vnt_celestial_greens",
            "plot_id": None,
            "title": "60ft Main Avenue Boulevard Alpha — Avenue Trees & Kerbstones",
            "description": "Drone inspection down the primary 60-foot boulevard showing smooth bitumen asphalt carpet, painted kerbstones, avenue saplings on both shoulders, underground utility corridors, and cross-junctions.",
            "media_url": "/ventures/celestial-greens/central-avenue-boulevard.jpg",
            "thumbnail_url": "/ventures/celestial-greens/central-avenue-boulevard.jpg",
            "category": "ROADS_INFRA",
            "media_type": "STANDARD_IMAGE",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 20, 2026",
            "source": "Project Engineering Quality Audit",
            "hotspots": []
        },
        {
            "id": "med_cg_colonnade_pan",
            "venture_id": "vnt_celestial_greens",
            "plot_id": None,
            "title": "Venture Colonnade Grand Arcade & Central Reservoir Aerial Survey",
            "description": "Sweeping panoramic aerial photograph showcasing the monumental classical entrance colonnade arcade, primary ingress boulevard, dedicated overhead water reservoir, and green forest buffer.",
            "media_url": "/ventures/celestial-greens/monumental-colonnade-panorama.jpg",
            "thumbnail_url": "/ventures/celestial-greens/monumental-colonnade-panorama.jpg",
            "category": "ENTRANCE",
            "media_type": "STANDARD_IMAGE",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 20, 2026",
            "source": "PlotSphere Regional Drone Mapping",
            "hotspots": []
        },
        {
            "id": "med_cg_watertank_plaza",
            "venture_id": "vnt_celestial_greens",
            "plot_id": None,
            "title": "Dedicated Overhead Water Reservoir & Central Circulation Plaza",
            "description": "Aerial survey of the 100,000-liter elevated overhead water reservoir ensuring 24/7 pressurized gravity water supply, central circulation roundabout, and landscaped avenue median.",
            "media_url": "/ventures/celestial-greens/water-tank-plaza.jpg",
            "thumbnail_url": "/ventures/celestial-greens/water-tank-plaza.jpg",
            "category": "SITE_PROGRESS",
            "media_type": "STANDARD_IMAGE",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 20, 2026",
            "source": "Public Health Engineering Survey",
            "hotspots": []
        }
    ]

    for m in media_items:
        vm = VentureMedia(
            id=m["id"],
            venture_id=m["venture_id"],
            plot_id=m.get("plot_id"),
            title=m["title"],
            description=m["description"],
            media_url=m["media_url"],
            thumbnail_url=m["thumbnail_url"],
            category=m["category"],
            media_type=m.get("media_type", "STANDARD_IMAGE"),
            source=m["source"],
            verification_status=m["verification_status"],
            is_published=m["is_published"],
            captured_date=m["captured_date"],
            hotspots=m.get("hotspots", [])
        )
        db.add(vm)
    db.commit()

    print("Successfully seeded authentic 360° panoramas, Plot #42, and Indian plotted development media!")

finally:
    db.close()
