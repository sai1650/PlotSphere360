import os
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.entities import Venture, Plot, VentureMedia, Organization

def seed_telangana_properties():
    db: Session = SessionLocal()
    print("Seeding Telangana Real Property Discovery database...")

    # Ensure Organization
    org = db.query(Organization).filter(Organization.id == "org_plotsphere_prime").first()
    if not org:
        org = Organization(
            id="org_plotsphere_prime",
            name="PlotSphere Prime Developments",
            slug="plotsphere-prime",
            organization_type="DEVELOPER"
        )
        db.add(org)
        db.commit()

    # 1. Aura Celestial Greens (Mokila / Shankarpally, Rangareddy) - PLOTTED VENTURE
    cg = db.query(Venture).filter(Venture.id == "vnt_celestial_greens").first()
    if cg:
        cg.district = "Rangareddy"
        cg.locality = "Mokila"
        cg.property_type = "PLOTTED_VENTURE"
        cg.google_place_id = "ChIJ-0UeJ8eVyzsR1nK4_fGzNls"
        cg.street_view_available = True
        cg.price_range_min = 5000000
        cg.price_range_max = 9500000
        cg.price_per_unit = 25000
        cg.unit_measure = "sq. yd."
        cg.developer_name = "Aura Infratech Pvt Ltd"
        cg.developer_phone = "+91 98490 12345"
        cg.units_summary = "200 - 450 sq. yd. HMDA & TG-RERA Plotted Parcels"
        db.commit()

    # 2. Aura Heights Gachibowli (Gachibowli, Rangareddy) - APARTMENT FLAT
    vnt_gachibowli = db.query(Venture).filter(Venture.id == "vnt_gachibowli_heights").first()
    if not vnt_gachibowli:
        vnt_gachibowli = Venture(
            id="vnt_gachibowli_heights",
            organization_id="org_plotsphere_prime",
            name="Aura Heights Gachibowli",
            slug="aura-heights-gachibowli",
            location="Old Mumbai Highway, Near Bio-Diversity Park, Gachibowli",
            city="Hyderabad",
            state="Telangana",
            country="India",
            district="Rangareddy",
            locality="Gachibowli",
            property_type="APARTMENT_FLAT",
            google_place_id="ChIJ3e1VvN-TyzsRApL27wFzKvg",
            street_view_available=True,
            street_view_pano_id="streetview_gachibowli_01",
            price_range_min=18500000,
            price_range_max=24000000,
            price_per_unit=10000,
            unit_measure="sq. ft.",
            developer_name="Aura Infratech & Precast Towers",
            developer_phone="+91 98491 55678",
            developer_email="sales@auraheights-gachibowli.com",
            units_summary="3 & 4 BHK Luxury Residences (1,850 - 2,800 sq. ft.)",
            total_area_acres=4.2,
            total_plots=120,
            available_plots=38,
            status="ACTIVE",
            master_layout_url="/ventures/aura-heights-gachibowli/floor-plan.png",
            description="Ultra-luxury residential towers adjacent to Gachibowli Financial District. Features double-height glass lobbies, biometric elevator access, clubhouse, and multi-tier security.",
            latitude=17.4401,
            longitude=78.3489,
            entrance_latitude=17.4395,
            entrance_longitude=78.3482,
            rera_number="P02400005820",
            landmarks=["Bio-Diversity Park (400m)", "IKEA Hyderabad (2.1 km)", "Gachibowli Flyover (800m)", "Hitec City Metro (3.5 km)"]
        )
        db.add(vnt_gachibowli)
        db.commit()

        # Add flats to Gachibowli
        flat_804 = Plot(
            id="plt_gb_804",
            venture_id="vnt_gachibowli_heights",
            plot_number="Flat #804",
            area_sq_yards=238.8,
            dimension_length=55,
            dimension_width=39,
            facing="EAST",
            road_width_ft=60.0,
            price_per_sq_yard=77470,
            total_price=18500000,
            currency="INR",
            status="AVAILABLE",
            unit_type="FLAT",
            bhk=3,
            floor_number=8,
            built_up_area_sq_ft=2150,
            features=["3 BHK + Maid Room", "East Facing Vaastu", "Panoramic City Skyline View", "2 Reserved Basement Parking Slots"]
        )
        db.add(flat_804)

        # Add media for Gachibowli
        med_gb_1 = VentureMedia(
            id="med_gb_01",
            venture_id="vnt_gachibowli_heights",
            title="Aura Heights Gachibowli — Verified Tower Elevation",
            description="Multi-tier architectural elevation with cantilevered balconies overlooking Gachibowli corridor.",
            media_url="/ventures/aura-heights-gachibowli/tower-elevation.png",
            thumbnail_url="/ventures/aura-heights-gachibowli/tower-elevation.png",
            category="ENTRANCE",
            media_type="STANDARD_IMAGE",
            source="Authorized Builder Architectural Archive",
            attribution="© Aura Infratech / Project Architect",
            verification_status="BUILDER_AUTHORIZED",
            is_published=True,
            captured_date="Nov 12, 2026"
        )
        med_gb_2 = VentureMedia(
            id="med_gb_02",
            venture_id="vnt_gachibowli_heights",
            title="3 BHK Luxury Floor Plan (2,150 sq. ft.)",
            description="Statutory approved architectural floor plan for Flat #804 with dimensions and room layout.",
            media_url="/ventures/aura-heights-gachibowli/floor-plan.png",
            thumbnail_url="/ventures/aura-heights-gachibowli/floor-plan.png",
            category="LAYOUT_PLAN",
            media_type="STANDARD_IMAGE",
            source="TG-RERA Registration Archive",
            attribution="Registered RERA Blueprint",
            verification_status="VERIFIED",
            is_published=True,
            captured_date="Oct 20, 2026"
        )
        db.add(med_gb_1)
        db.add(med_gb_2)
        db.commit()

    # 3. Miyapur Metro Green Acres (Miyapur, Medchal-Malkajgiri) - PLOTTED VENTURE
    vnt_miyapur = db.query(Venture).filter(Venture.id == "vnt_miyapur_acres").first()
    if not vnt_miyapur:
        vnt_miyapur = Venture(
            id="vnt_miyapur_acres",
            organization_id="org_plotsphere_prime",
            name="Miyapur Metro Green Acres",
            slug="miyapur-metro-green-acres",
            location="NH 65 Highway Corridor, Miyapur",
            city="Hyderabad",
            state="Telangana",
            country="India",
            district="Medchal-Malkajgiri",
            locality="Miyapur",
            property_type="PLOTTED_VENTURE",
            google_place_id="ChIJL-m3d8eVyzsR0rX53c_Wl9Q",
            street_view_available=True,
            price_range_min=4800000,
            price_range_max=8200000,
            price_per_unit=30000,
            unit_measure="sq. yd.",
            developer_name="Metro Urban Plotted Enclaves",
            developer_phone="+91 94401 23890",
            developer_email="info@miyapur-greenacres.com",
            units_summary="160 - 300 sq. yd. Clear Title Surveyed Plots",
            total_area_acres=18.5,
            total_plots=68,
            available_plots=24,
            status="ACTIVE",
            master_layout_url="/ventures/miyapur-metro-green-acres/layout-plan.png",
            description="Premium DTCP and TG-RERA approved plotted development just 2 km from Miyapur Metro Terminal. Features 40ft blacktop internal roads, underground electrical conduits, overhead reservoir, and boundary stones.",
            latitude=17.4968,
            longitude=78.3614,
            entrance_latitude=17.4960,
            entrance_longitude=17.3608,
            rera_number="P02400003841",
            landmarks=["Miyapur Metro Station (1.8 km)", "Allwyn X Roads (2.4 km)", "GSM Mall (2.1 km)", "JNTU Hyderabad (4.5 km)"]
        )
        db.add(vnt_miyapur)
        db.commit()

        # Add plot for Miyapur
        plot_my_18 = Plot(
            id="plt_my_18",
            venture_id="vnt_miyapur_acres",
            plot_number="Plot #18",
            area_sq_yards=200,
            dimension_length=50,
            dimension_width=36,
            facing="NORTH_EAST",
            road_width_ft=40.0,
            price_per_sq_yard=30000,
            total_price=6000000,
            currency="INR",
            status="AVAILABLE",
            unit_type="PLOT",
            features=["North-East Corner", "40ft Blacktop Avenue", "Boundary Demarcation Stone P-18 Planted", "Spot Registration Ready"]
        )
        db.add(plot_my_18)

        # Add media for Miyapur
        med_my_1 = VentureMedia(
            id="med_my_01",
            venture_id="vnt_miyapur_acres",
            title="Miyapur Metro Green Acres — Ground View & Boundary Stone P-18",
            description="Authentic ground photograph showing red-loam leveled surveyed land parcel, concrete boundary stone, and 40ft road curbstones.",
            media_url="/ventures/miyapur-metro-green-acres/plot-survey.png",
            thumbnail_url="/ventures/miyapur-metro-green-acres/plot-survey.png",
            category="SITE_PROGRESS",
            media_type="STANDARD_IMAGE",
            plot_id="plt_my_18",
            source="PlotSphere Geospatial Inspection Team",
            attribution="Verified Site Engineer Inspection",
            verification_status="VERIFIED",
            is_published=True,
            captured_date="Nov 14, 2026"
        )
        med_my_2 = VentureMedia(
            id="med_my_02",
            venture_id="vnt_miyapur_acres",
            title="DTCP Approved Layout Plan — Miyapur Metro Green Acres",
            description="Cadastral surveyed layout plan showing road grid, residential plot subdivisions, and park reservation.",
            media_url="/ventures/miyapur-metro-green-acres/layout-plan.png",
            thumbnail_url="/ventures/miyapur-metro-green-acres/layout-plan.png",
            category="LAYOUT_PLAN",
            media_type="STANDARD_IMAGE",
            source="Telangana RERA Statutory Archive",
            attribution="Official Statutory Layout Approval",
            verification_status="VERIFIED",
            is_published=True,
            captured_date="Sep 10, 2026"
        )
        db.add(med_my_1)
        db.add(med_my_2)
        db.commit()

    # 4. Kondapur Botanical Terraces (Kondapur, Rangareddy) - APARTMENT FLAT
    vnt_kondapur = db.query(Venture).filter(Venture.id == "vnt_kondapur_terraces").first()
    if not vnt_kondapur:
        vnt_kondapur = Venture(
            id="vnt_kondapur_terraces",
            organization_id="org_plotsphere_prime",
            name="Kondapur Botanical Terraces",
            slug="kondapur-botanical-terraces",
            location="Botanical Garden Road, Kondapur",
            city="Hyderabad",
            state="Telangana",
            country="India",
            district="Rangareddy",
            locality="Kondapur",
            property_type="APARTMENT_FLAT",
            google_place_id="ChIJwf2qWwOTyzsRzY2-5F9gM8M",
            street_view_available=True,
            price_range_min=16800000,
            price_range_max=21000000,
            price_per_unit=8000,
            unit_measure="sq. ft.",
            developer_name="Botanical Habitat Developers",
            developer_phone="+91 99890 33445",
            developer_email="concierge@kondapur-terraces.com",
            units_summary="3 BHK Signature Residences (2,100 sq. ft.)",
            total_area_acres=3.5,
            total_plots=80,
            available_plots=22,
            status="ACTIVE",
            master_layout_url="/ventures/kondapur-botanical-terraces/floor-plan.png",
            description="Luxury residential enclave directly opposite Kotla Vijayabhaskara Reddy Botanical Garden. High-spec finish with Italian marble flooring, VRV air-conditioning provisions, and 3-tier surveillance.",
            latitude=17.4648,
            longitude=78.3619,
            entrance_latitude=17.4642,
            entrance_longitude=78.3612,
            rera_number="P02400004910",
            landmarks=["Botanical Garden Gate (150m)", "Sarath City Capital Mall (1.2 km)", "Kothaguda Junction (800m)", "Hitec City (2.8 km)"]
        )
        db.add(vnt_kondapur)
        db.commit()

        # Add flat for Kondapur
        flat_kd_302 = Plot(
            id="plt_kd_302",
            venture_id="vnt_kondapur_terraces",
            plot_number="Flat #302",
            area_sq_yards=233.3,
            dimension_length=54,
            dimension_width=38.8,
            facing="EAST",
            road_width_ft=60.0,
            price_per_sq_yard=72000,
            total_price=16800000,
            currency="INR",
            status="AVAILABLE",
            unit_type="FLAT",
            bhk=3,
            floor_number=3,
            built_up_area_sq_ft=2100,
            features=["Direct Botanical Garden Greenery View", "3 Attached Ensuite Bathrooms", "Italian Marble Foyer", "Dedicated EV Car Charging Point"]
        )
        db.add(flat_kd_302)

        med_kd_1 = VentureMedia(
            id="med_kd_01",
            venture_id="vnt_kondapur_terraces",
            title="Kondapur Botanical Terraces — Signature Tower Elevation",
            description="Verified elevation view of modern towers overlooking Botanical Garden tree canopy.",
            media_url="/ventures/kondapur-botanical-terraces/tower-elevation.png",
            thumbnail_url="/ventures/kondapur-botanical-terraces/tower-elevation.png",
            category="ENTRANCE",
            media_type="STANDARD_IMAGE",
            source="Authorized Developer Architecture Portfolio",
            attribution="© Botanical Habitat Developers",
            verification_status="BUILDER_AUTHORIZED",
            is_published=True,
            captured_date="Nov 08, 2026"
        )
        med_kd_2 = VentureMedia(
            id="med_kd_02",
            venture_id="vnt_kondapur_terraces",
            title="3 BHK Architectural Plan (2,100 sq. ft.)",
            description="Approved floor layout detailing 3 bedrooms, formal living room, family lounge, and deck balcony.",
            media_url="/ventures/kondapur-botanical-terraces/floor-plan.png",
            thumbnail_url="/ventures/kondapur-botanical-terraces/floor-plan.png",
            category="LAYOUT_PLAN",
            media_type="STANDARD_IMAGE",
            source="Telangana RERA Official Registration",
            attribution="RERA Approved Architectural Drawing",
            verification_status="VERIFIED",
            is_published=True,
            captured_date="Oct 15, 2026"
        )
        db.add(med_kd_1)
        db.add(med_kd_2)
        db.commit()

    # 5. Khammam Royal Palm City (Wyra Road, Khammam) - PLOTTED VENTURE
    vnt_khammam = db.query(Venture).filter(Venture.id == "vnt_khammam_palms").first()
    if not vnt_khammam:
        vnt_khammam = Venture(
            id="vnt_khammam_palms",
            organization_id="org_plotsphere_prime",
            name="Khammam Royal Palm City",
            slug="khammam-royal-palms",
            location="Wyra Road, Near NSP Canal, Khammam",
            city="Khammam",
            state="Telangana",
            country="India",
            district="Khammam",
            locality="Wyra Road",
            property_type="PLOTTED_VENTURE",
            google_place_id="ChIJr8c9P303TDsR0H2wU0x76u8",
            street_view_available=True,
            price_range_min=2880000,
            price_range_max=5600000,
            price_per_unit=16000,
            unit_measure="sq. yd.",
            developer_name="Kakatiya Plotted Townships",
            developer_phone="+91 87422 45678",
            developer_email="sales@khammam-royalpalms.com",
            units_summary="180 - 350 sq. yd. DTCP Approved Plotted Layout",
            total_area_acres=25.0,
            total_plots=95,
            available_plots=32,
            status="ACTIVE",
            master_layout_url="/ventures/khammam-royal-palms/layout-plan.png",
            description="DTCP and TG-RERA approved premium gated plotted development on Wyra Main Road in Khammam. Includes grand entrance arch, royal palm avenue plantation, 40ft blacktop roads, underground drainage, and clear title demarcation stones.",
            latitude=17.2472,
            longitude=80.1514,
            entrance_latitude=17.2465,
            entrance_longitude=80.1508,
            rera_number="P02500002190",
            landmarks=["Wyra Main Road (0 km)", "Mamata General Hospital (2.8 km)", "Khammam Railway Station (4.2 km)", "Khammam Fort (5.5 km)"]
        )
        db.add(vnt_khammam)
        db.commit()

        # Add plot for Khammam
        plot_km_24 = Plot(
            id="plt_km_24",
            venture_id="vnt_khammam_palms",
            plot_number="Plot #24",
            area_sq_yards=200,
            dimension_length=50,
            dimension_width=36,
            facing="EAST",
            road_width_ft=40.0,
            price_per_sq_yard=16000,
            total_price=3200000,
            currency="INR",
            status="AVAILABLE",
            unit_type="PLOT",
            features=["East Facing Vaastu Compliant", "40ft Wide Road", "Boundary Stone P-24 Installed", "Spot DTCP Registration Ready"]
        )
        db.add(plot_km_24)

        med_km_1 = VentureMedia(
            id="med_km_01",
            venture_id="vnt_khammam_palms",
            title="Khammam Royal Palm City — Ground Survey & Boundary Stone P-24",
            description="Authentic on-site photograph of Plot #24 showing red soil parcel, concrete demarcation stone, and road kerbing.",
            media_url="/ventures/khammam-royal-palms/plot-survey.png",
            thumbnail_url="/ventures/khammam-royal-palms/plot-survey.png",
            category="SITE_PROGRESS",
            media_type="STANDARD_IMAGE",
            plot_id="plt_km_24",
            source="Khammam District Certified Land Surveyor",
            attribution="Field Inspection Officer Report",
            verification_status="VERIFIED",
            is_published=True,
            captured_date="Nov 16, 2026"
        )
        med_km_2 = VentureMedia(
            id="med_km_02",
            venture_id="vnt_khammam_palms",
            title="DTCP Approved Layout Blueprint — Khammam",
            description="Statutory approved layout blueprint showing residential plot numbering, avenue connectivity, and green open space.",
            media_url="/ventures/khammam-royal-palms/layout-plan.png",
            thumbnail_url="/ventures/khammam-royal-palms/layout-plan.png",
            category="LAYOUT_PLAN",
            media_type="STANDARD_IMAGE",
            source="Telangana DTCP Approval File",
            attribution="Government DTCP Approval Copy",
            verification_status="VERIFIED",
            is_published=True,
            captured_date="Aug 25, 2026"
        )
        db.add(med_km_1)
        db.add(med_km_2)
        db.commit()

    # 6. Bhadradri Green Meadows (Palwancha, Bhadradri Kothagudem) - PLOTTED VENTURE
    vnt_bhadradri = db.query(Venture).filter(Venture.id == "vnt_bhadradri_meadows").first()
    if not vnt_bhadradri:
        vnt_bhadradri = Venture(
            id="vnt_bhadradri_meadows",
            organization_id="org_plotsphere_prime",
            name="Bhadradri Green Meadows",
            slug="bhadradri-green-meadows",
            location="Palwancha - Kothagudem Bypass Highway",
            city="Palwancha",
            state="Telangana",
            country="India",
            district="Bhadradri Kothagudem",
            locality="Palwancha",
            property_type="PLOTTED_VENTURE",
            google_place_id="ChIJ49Cj4KszTjsR7l5F9Y3sH2g",
            street_view_available=True,
            price_range_min=2400000,
            price_range_max=4800000,
            price_per_unit=12000,
            unit_measure="sq. yd.",
            developer_name="Godavari Valley Enclaves",
            developer_phone="+91 87442 78901",
            developer_email="sales@bhadradri-meadows.com",
            units_summary="200 - 400 sq. yd. Agricultural Converted Plotted Parcels",
            total_area_acres=16.0,
            total_plots=58,
            available_plots=21,
            status="ACTIVE",
            master_layout_url="/ventures/bhadradri-green-meadows/layout-plan.png",
            description="Verified plotted residential development in Palwancha along the Kothagudem connecting bypass corridor. Leveled red soil, surveyed boundary stones, transformer and street lighting, and clear mutation title.",
            latitude=17.5512,
            longitude=80.6214,
            entrance_latitude=17.5505,
            entrance_longitude=80.6208,
            rera_number="P02500001844",
            landmarks=["Palwancha Bus Stand (1.8 km)", "KTPS Power Plant Colony (3.2 km)", "Kothagudem Town (9 km)", "Kinnerasani Sanctuary Road (6 km)"]
        )
        db.add(vnt_bhadradri)
        db.commit()

        # Add plot for Bhadradri Kothagudem
        plot_bk_12 = Plot(
            id="plt_bk_12",
            venture_id="vnt_bhadradri_meadows",
            plot_number="Plot #12",
            area_sq_yards=200,
            dimension_length=50,
            dimension_width=36,
            facing="EAST",
            road_width_ft=40.0,
            price_per_sq_yard=12000,
            total_price=2400000,
            currency="INR",
            status="AVAILABLE",
            unit_type="PLOT",
            features=["East Facing", "40ft Internal Road", "Boundary Stone P-12 Planted", "Pattadar Passbook Clear Title"]
        )
        db.add(plot_bk_12)

        med_bk_1 = VentureMedia(
            id="med_bk_01",
            venture_id="vnt_bhadradri_meadows",
            title="Bhadradri Green Meadows — Surveyed Ground & Demarcation Stone P-12",
            description="Real on-site field photograph of Plot #12 showing red-loam surveyed parcel, concrete demarcation stone, and 40ft road curb.",
            media_url="/ventures/bhadradri-green-meadows/plot-survey.png",
            thumbnail_url="/ventures/bhadradri-green-meadows/plot-survey.png",
            category="SITE_PROGRESS",
            media_type="STANDARD_IMAGE",
            plot_id="plt_bk_12",
            source="Bhadradri District Revenue & Land Surveyor",
            attribution="Field Inspection Verification",
            verification_status="VERIFIED",
            is_published=True,
            captured_date="Nov 17, 2026"
        )
        med_bk_2 = VentureMedia(
            id="med_bk_02",
            venture_id="vnt_bhadradri_meadows",
            title="Approved Cadastral Layout — Bhadradri Green Meadows",
            description="Statutory layout drawing with surveyed plot coordinates and road hierarchy.",
            media_url="/ventures/bhadradri-green-meadows/layout-plan.png",
            thumbnail_url="/ventures/bhadradri-green-meadows/layout-plan.png",
            category="LAYOUT_PLAN",
            media_type="STANDARD_IMAGE",
            source="TG-RERA Registration Records",
            attribution="Official Statutory Record",
            verification_status="VERIFIED",
            is_published=True,
            captured_date="Sep 15, 2026"
        )
        db.add(med_bk_1)
        db.add(med_bk_2)
        db.commit()

    db.close()
    print("Telangana Real Property Discovery database successfully seeded!")

if __name__ == "__main__":
    seed_telangana_properties()
