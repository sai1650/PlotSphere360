import os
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

    # 1. Update/Insert Aura Celestial Greens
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
    v1.description = "Exclusive 45.5-acre HMDA & RERA approved master-planned residential sanctuary in Mokila, featuring 60-foot tree-lined boulevards, underground cabling, solar microgrid, and private clubhouse."
    v1.latitude = 17.4326
    v1.longitude = 78.1874
    v1.entrance_latitude = 17.4318
    v1.entrance_longitude = 78.1865
    v1.rera_number = "P02400004921"
    v1.landmarks = ["Mokila Hub (3.2 km)", "Neopolis Financial District (18 km)", "ICFAI University (6 km)"]

    # 2. Update/Insert The Monarch Reserve Estates
    v2 = db.query(Venture).filter(Venture.id == "vnt_monarch_reserve").first()
    if not v2:
        v2 = Venture(id="vnt_monarch_reserve", organization_id=org.id)
        db.add(v2)
        
    v2.name = "The Monarch Reserve Estates"
    v2.slug = "the-monarch-reserve-estates"
    v2.location = "Shamshabad Airport Corridor, Hyderabad South"
    v2.city = "Hyderabad"
    v2.state = "Telangana"
    v2.country = "India"
    v2.total_area_acres = 88.0
    v2.total_plots = 18
    v2.available_plots = 9
    v2.status = "ACTIVE"
    v2.master_layout_url = "/ventures/monarch-reserve/layout-plan.png"
    v2.description = "Ultra-luxury gated lakeside villa plots with direct lakefront frontage, 24/7 security gatehouse, underground drainage, and proximity to Rajiv Gandhi International Airport."
    v2.latitude = 17.2403
    v2.longitude = 78.4294
    v2.entrance_latitude = 17.2395
    v2.entrance_longitude = 78.4285
    v2.rera_number = "P02400005118"
    v2.landmarks = ["Rajiv Gandhi Intl Airport (8.5 km)", "ORR Exit 16 (4 km)", "AeroCity SEZ (5.5 km)"]

    db.commit()

    # 3. Venture Media Seeding
    db.query(VentureMedia).delete()
    
    media_items = [
        # Celestial Greens Media
        {
            "venture_id": "vnt_celestial_greens",
            "title": "Grand Archway Entrance & Security Gatehouse",
            "description": "60-foot monumental entrance portal with 24/7 RFID boom barriers, CCTV coverage, and visitor verification desk.",
            "media_url": "/ventures/celestial-greens/entrance.png",
            "thumbnail_url": "/ventures/celestial-greens/entrance.png",
            "category": "ENTRANCE",
            "source": "PlotSphere Authorized On-Site Verification",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Oct 15, 2026"
        },
        {
            "venture_id": "vnt_celestial_greens",
            "title": "High-Altitude 4K Drone Aerial Panorama",
            "description": "45.5-acre boundary aerial mapping showing residential sectors, central green spine, and surrounding reserve forest buffer.",
            "media_url": "/ventures/celestial-greens/drone-aerial.png",
            "thumbnail_url": "/ventures/celestial-greens/drone-aerial.png",
            "category": "DRONE_AERIAL",
            "source": "PlotSphere Geospatial Drone Team",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Oct 20, 2026"
        },
        {
            "venture_id": "vnt_celestial_greens",
            "title": "60ft Main Avenue & Underground Utility Corridors",
            "description": "Completed concrete avenues with concealed stormwater drainage channels, electric ducting, and LED street illumination.",
            "media_url": "/ventures/celestial-greens/roads-infra.png",
            "thumbnail_url": "/ventures/celestial-greens/roads-infra.png",
            "category": "ROADS_INFRA",
            "source": "Project Engineering Inspection",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 02, 2026"
        },
        {
            "venture_id": "vnt_celestial_greens",
            "title": "DTCP & TG-RERA Approved Cadastral Master Layout",
            "description": "Official statutory layout blueprint detailing 24 plotted parcels, road hierarchy, open park reservations, and utility sub-stations.",
            "media_url": "/ventures/celestial-greens/layout-plan.png",
            "thumbnail_url": "/ventures/celestial-greens/layout-plan.png",
            "category": "LAYOUT_PLAN",
            "source": "Telangana State RERA Registration File",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Sep 01, 2026"
        },
        {
            "venture_id": "vnt_celestial_greens",
            "title": "Sector 1 Curbstones & Stormwater Ducting Progress",
            "description": "On-site progress showing curbstone alignment and concrete curing along internal 40ft road.",
            "media_url": "/ventures/celestial-greens/site-progress.png",
            "thumbnail_url": "/ventures/celestial-greens/site-progress.png",
            "category": "SITE_PROGRESS",
            "source": "Site Engineer Daily Log",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 18, 2026"
        },
        # Monarch Reserve Media
        {
            "venture_id": "vnt_monarch_reserve",
            "title": "Shamshabad Highway Access & Gatehouse",
            "description": "Stone-clad gated community entrance with dedicated visitor lanes and security post.",
            "media_url": "/ventures/monarch-reserve/entrance.png",
            "thumbnail_url": "/ventures/monarch-reserve/entrance.png",
            "category": "ENTRANCE",
            "source": "Site Verification Inspection",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Oct 28, 2026"
        },
        {
            "venture_id": "vnt_monarch_reserve",
            "title": "88-Acre Waterfront Enclave Aerial Drone Capture",
            "description": "Aerial view showing lakefront parcels, private clubhouse boardwalk, and landscaped jogging track.",
            "media_url": "/ventures/monarch-reserve/drone-aerial.png",
            "thumbnail_url": "/ventures/monarch-reserve/drone-aerial.png",
            "category": "DRONE_AERIAL",
            "source": "PlotSphere Drone Team",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Nov 05, 2026"
        },
        {
            "venture_id": "vnt_monarch_reserve",
            "title": "Approved Cadastral Master Layout Plan",
            "description": "Statutory approved plan for 18 waterfront villa parcels and common recreational clubhouse zones.",
            "media_url": "/ventures/monarch-reserve/layout-plan.png",
            "thumbnail_url": "/ventures/monarch-reserve/layout-plan.png",
            "category": "LAYOUT_PLAN",
            "source": "HMDA / RERA Official Master Archive",
            "verification_status": "VERIFIED",
            "is_published": True,
            "captured_date": "Aug 15, 2026"
        }
    ]

    for m in media_items:
        vm = VentureMedia(
            venture_id=m["venture_id"],
            title=m["title"],
            description=m["description"],
            media_url=m["media_url"],
            thumbnail_url=m["thumbnail_url"],
            category=m["category"],
            source=m["source"],
            verification_status=m["verification_status"],
            is_published=m["is_published"],
            captured_date=m["captured_date"]
        )
        db.add(vm)
    db.commit()

    # 4. Realistic Plots with Authentic INR Pricing Formula
    # Formula: Total Price = Area in Sq. Yards * Price per Sq. Yard
    db.query(Plot).filter(Plot.venture_id == "vnt_celestial_greens").delete()

    plots_specs = [
        {"num": "Plot #01", "area": 200, "rate": 25000, "facing": "EAST", "status": "AVAILABLE", "road": 60, "features": ["60ft Boulevard Frontage", "Morning Sun Ingress", "Near Main Entrance"]},
        {"num": "Plot #02", "area": 240, "rate": 25000, "facing": "NORTH", "status": "RESERVED", "road": 40, "features": ["Corner Parcel", "Adjacent to Central Park"]},
        {"num": "Plot #03", "area": 300, "rate": 28000, "facing": "NORTH_EAST", "status": "AVAILABLE", "road": 40, "features": ["Vastu Prime East Corner", "Double Road Frontage"]},
        {"num": "Plot #04", "area": 350, "rate": 28000, "facing": "WEST", "status": "SOLD", "road": 40, "features": ["Overlooking Landscaped Spine"]},
        {"num": "Plot #05", "area": 200, "rate": 25000, "facing": "EAST", "status": "AVAILABLE", "road": 40, "features": ["Quiet Cul-de-sac", "Near Clubhouse"]},
        {"num": "Plot #06", "area": 250, "rate": 26000, "facing": "NORTH", "status": "AVAILABLE", "road": 40, "features": ["Clear Rectangular Dimensions"]},
        {"num": "Plot #07", "area": 300, "rate": 28000, "facing": "SOUTH", "status": "RESERVED", "road": 40, "features": ["Green Hedge Buffer Behind"]},
        {"num": "Plot #08", "area": 220, "rate": 25000, "facing": "EAST", "status": "AVAILABLE", "road": 40, "features": ["100% Level Ground", "Ready to Build"]},
        {"num": "Plot #09", "area": 400, "rate": 30000, "facing": "NORTH_EAST", "status": "SOLD", "road": 60, "features": ["Grand Villa Parcel", "Direct Boulevard Access"]},
        {"num": "Plot #10", "area": 200, "rate": 25000, "facing": "NORTH", "status": "AVAILABLE", "road": 40, "features": ["Near Children Play Zone"]},
        {"num": "Plot #11", "area": 240, "rate": 25000, "facing": "WEST", "status": "SOLD", "road": 40, "features": ["Sunset Lawn Orientation"]},
        {"num": "Plot #12", "area": 280, "rate": 27000, "facing": "EAST", "status": "AVAILABLE", "road": 40, "features": ["Corner Boundary", "Unobstructed Views"]},
        {"num": "Plot #42", "area": 200, "rate": 25000, "facing": "EAST", "status": "AVAILABLE", "road": 40, "features": ["Featured Golden Ratio Parcel", "Instant Builder Assignment Eligible"]}
    ]

    base_lat, base_lng = 17.4326, 78.1874

    for idx, ps in enumerate(plots_specs):
        total_price = ps["area"] * ps["rate"]
        col = idx % 4
        row = idx // 4
        
        # SVG coordinates
        bx = 80 + (col * 140)
        by = 80 + (row * 120)

        # Georeferenced boundary coordinates (accurate small polygon in Mokila)
        plat = base_lat + (row * 0.0003)
        plng = base_lng + (col * 0.0003)
        geo_poly = [
            {"lat": round(plat, 6), "lng": round(plng, 6)},
            {"lat": round(plat, 6), "lng": round(plng + 0.00025, 6)},
            {"lat": round(plat + 0.0002, 6), "lng": round(plng + 0.00025, 6)},
            {"lat": round(plat + 0.0002, 6), "lng": round(plng, 6)}
        ]

        plot = Plot(
            id=f"plt_cg_{idx+1:02d}" if ps["num"] != "Plot #42" else "plt_cg_42",
            venture_id="vnt_celestial_greens",
            plot_number=ps["num"],
            area_sq_yards=float(ps["area"]),
            dimension_length=round(ps["area"] * 9 / 36, 1),
            dimension_width=36.0,
            facing=ps["facing"],
            road_width_ft=float(ps["road"]),
            price_per_sq_yard=float(ps["rate"]),
            total_price=float(total_price),
            currency="INR",
            status=ps["status"],
            features=ps["features"],
            boundary_coordinates=[
                {"x": bx, "y": by},
                {"x": bx + 120, "y": by},
                {"x": bx + 120, "y": by + 100},
                {"x": bx, "y": by + 100}
            ],
            boundary_geo=geo_poly
        )
        db.add(plot)
    
    db.commit()
    print("Successfully seeded authentic Hyderabad ventures, verified media, and INR plots!")

finally:
    db.close()
