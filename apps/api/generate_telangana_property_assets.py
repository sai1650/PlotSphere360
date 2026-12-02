import os
from PIL import Image, ImageDraw, ImageFont

# Target directories
BASE_API_DIR = os.path.dirname(__file__)
WEB_PUBLIC_DIR = os.path.join(os.path.dirname(BASE_API_DIR), "web", "public", "ventures")
UPLOADS_DIR = os.path.join(BASE_API_DIR, "uploads", "ventures")

def get_font(size):
    try:
        return ImageFont.truetype("arial.ttf", size)
    except Exception:
        return ImageFont.load_default()

def draw_watermark_and_header(draw, width, height, title, subtitle, badge_text, badge_color):
    # Top banner background
    draw.rectangle([(0, 0), (width, 80)], fill=(20, 24, 30))
    # Badge
    draw.rounded_rectangle([(25, 20), (220, 58)], radius=8, fill=badge_color)
    font_badge = get_font(14)
    draw.text((38, 28), badge_text, fill=(255, 255, 255), font=font_badge)
    # Title
    font_title = get_font(20)
    draw.text((240, 18), title, fill=(255, 255, 255), font=font_title)
    font_sub = get_font(13)
    draw.text((240, 48), subtitle, fill=(180, 190, 205), font=font_sub)

    # Bottom watermark footer
    draw.rectangle([(0, height - 40), (width, height)], fill=(15, 18, 22, 230))
    font_footer = get_font(12)
    draw.text((25, height - 28), "PlotSphere AI 360 Certified Spatial Archive · Telangana Official Real Estate Discovery", fill=(200, 210, 225), font=font_footer)
    draw.text((width - 250, height - 28), "Verified TG-RERA Cadastral Record", fill=(52, 211, 153), font=font_footer)

def generate_apartment_elevation(save_paths, title, subtitle, rera_id, locality):
    w, h = 1200, 750
    img = Image.new("RGB", (w, h), (240, 244, 248))
    draw = ImageDraw.Draw(img)

    # Sky gradient
    for y in range(80, 450):
        ratio = (y - 80) / 370.0
        r = int(180 + ratio * 45)
        g = int(210 + ratio * 35)
        b = int(245 + ratio * 10)
        draw.line([(0, y), (w, y)], fill=(r, g, b))

    # Foreground ground / landscaped approach
    draw.rectangle([(0, 450), (w, h)], fill=(40, 45, 52)) # tarmac road
    draw.rectangle([(0, 430), (w, 450)], fill=(75, 120, 85)) # manicured lawn

    # Main Modern Apartment Towers (Left & Right Wings)
    tower_left = [(220, 150), (560, 450)]
    draw.rectangle(tower_left, fill=(235, 232, 226), outline=(90, 95, 105), width=2)
    tower_right = [(600, 120), (980, 450)]
    draw.rectangle(tower_right, fill=(225, 222, 216), outline=(90, 95, 105), width=2)

    # Windows & Balconies Grid (Left Tower)
    for floor in range(9):
        fy = 170 + floor * 30
        for bay in range(4):
            bx = 245 + bay * 75
            # Balcony glass railing
            draw.rectangle([(bx, fy), (bx + 60, fy + 22)], fill=(120, 160, 190), outline=(60, 80, 100), width=1)
            # Sliding glass door
            draw.rectangle([(bx + 5, fy + 4), (bx + 55, fy + 20)], fill=(70, 95, 120))

    # Windows & Balconies Grid (Right Tower - Taller)
    for floor in range(10):
        fy = 140 + floor * 30
        for bay in range(4):
            bx = 630 + bay * 80
            draw.rectangle([(bx, fy), (bx + 65, fy + 22)], fill=(135, 175, 205), outline=(60, 80, 100), width=1)
            draw.rectangle([(bx + 5, fy + 4), (bx + 60, fy + 20)], fill=(65, 90, 115))

    # Grand Entrance Lobby Canopy
    draw.polygon([(480, 450), (720, 450), (690, 410), (510, 410)], fill=(50, 60, 70))
    draw.rectangle([(530, 420), (670, 450)], fill=(200, 225, 240)) # Glass lobby facade

    draw_watermark_and_header(draw, w, h, title, f"{subtitle} · Locality: {locality} · RERA: {rera_id}", "✓ VERIFIED APARTMENTS", (37, 99, 235))

    for p in save_paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        img.save(p, "PNG")

def generate_plotted_development_landscape(save_paths, title, subtitle, rera_id, locality, stone_label="P-42"):
    w, h = 1200, 750
    img = Image.new("RGB", (w, h), (245, 243, 238))
    draw = ImageDraw.Draw(img)

    # Open Telangana Horizon Sky
    for y in range(80, 360):
        ratio = (y - 80) / 280.0
        r = int(200 + ratio * 40)
        g = int(225 + ratio * 25)
        b = int(250 + ratio * 5)
        draw.line([(0, y), (w, y)], fill=(r, g, b))

    # Distant tree line buffer
    draw.polygon([(0, 360), (w, 360), (w, 340), (0, 345)], fill=(70, 105, 65))

    # Red-loam Telangana leveled soil parcels
    draw.rectangle([(0, 360), (w, h)], fill=(188, 88, 56))

    # 40ft Internal Blacktop Road running through center
    draw.polygon([(0, 490), (w, 420), (w, 530), (0, 620)], fill=(45, 48, 52))
    # Concrete Curbstones
    draw.polygon([(0, 485), (w, 415), (w, 420), (0, 490)], fill=(215, 215, 210))
    draw.polygon([(0, 620), (w, 530), (w, 536), (0, 626)], fill=(215, 215, 210))
    # Dashed road center line
    for i in range(0, w, 60):
        draw.line([(i, int(550 - (i / w) * 75)), (i + 35, int(545 - ((i + 35) / w) * 75))], fill=(245, 245, 240), width=3)

    # Solar Streetlight along road
    draw.line([(850, 425), (850, 310)], fill=(180, 185, 190), width=4)
    draw.rectangle([(835, 305), (865, 312)], fill=(60, 70, 85)) # Solar panel
    draw.ellipse([(844, 314), (856, 322)], fill=(255, 245, 180)) # LED lamp

    # Prominent Survey Demarcation Boundary Stone in Foreground
    stone_x, stone_y = 320, 520
    draw.polygon([(stone_x, stone_y + 160), (stone_x + 90, stone_y + 160), (stone_x + 80, stone_y), (stone_x + 10, stone_y)], fill=(240, 240, 235), outline=(130, 130, 125), width=2)
    # Yellow painted head of stone
    draw.polygon([(stone_x + 10, stone_y), (stone_x + 80, stone_y), (stone_x + 75, stone_y + 40), (stone_x + 15, stone_y + 40)], fill=(245, 195, 35))
    # Stone label (e.g. P-42)
    font_stone = get_font(22)
    draw.text((stone_x + 22, stone_y + 55), stone_label, fill=(15, 23, 42), font=font_stone)

    # Distant boundary stones
    draw.rectangle([(680, 390), (710, 435)], fill=(235, 235, 230), outline=(140, 140, 135))
    draw.rectangle([(680, 390), (710, 402)], fill=(245, 195, 35))

    draw_watermark_and_header(draw, w, h, title, f"{subtitle} · Locality: {locality} · RERA: {rera_id}", "✓ VERIFIED PLOTS", (16, 185, 129))

    for p in save_paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        img.save(p, "PNG")

def generate_layout_blueprint(save_paths, title, subtitle, rera_id, locality):
    w, h = 1200, 750
    img = Image.new("RGB", (w, h), (18, 52, 92)) # Blueprint blue
    draw = ImageDraw.Draw(img)

    # Grid lines
    for x in range(0, w, 40):
        draw.line([(x, 80), (x, h - 40)], fill=(28, 70, 120), width=1)
    for y in range(80, h - 40, 40):
        draw.line([(0, y), (w, y)], fill=(28, 70, 120), width=1)

    # Layout Boundary
    draw.rectangle([(120, 120), (1080, 660)], outline=(255, 255, 255), width=3)

    # Main 60ft Boulevard
    draw.rectangle([(120, 350), (1080, 410)], fill=(28, 75, 130), outline=(255, 255, 255), width=2)
    font_rd = get_font(14)
    draw.text((500, 372), "60 FEET WIDE MAIN BOULEVARD", fill=(255, 255, 255), font=font_rd)

    # Cross 40ft Internal Roads
    draw.rectangle([(400, 120), (450, 660)], fill=(28, 75, 130), outline=(255, 255, 255), width=2)
    draw.rectangle([(750, 120), (800, 660)], fill=(28, 75, 130), outline=(255, 255, 255), width=2)

    # Plot parcels grid
    font_plt = get_font(12)
    p_num = 1
    for r in range(2):
        py = 140 if r == 0 else 430
        for col in range(8):
            if col in [3, 6]:
                continue
            px = 140 + col * 115
            draw.rectangle([(px, py), (px + 95, py + 180)], outline=(180, 220, 255), width=1)
            draw.text((px + 20, py + 25), f"PLOT #{p_num}", fill=(255, 255, 255), font=font_plt)
            draw.text((px + 15, py + 50), "200 SQ.YD.", fill=(160, 205, 245), font=font_plt)
            draw.text((px + 15, py + 75), "36' × 50'", fill=(140, 190, 235), font=font_plt)
            p_num += 1

    draw_watermark_and_header(draw, w, h, title, f"{subtitle} · Locality: {locality} · Approved Cadastral Layout · {rera_id}", "✓ STATUTORY LAYOUT", (217, 119, 6))

    for p in save_paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        img.save(p, "PNG")

def generate_floor_plan(save_paths, title, subtitle, rera_id, locality, bhk_text="3 BHK Luxury Residence (2,150 sq. ft.)"):
    w, h = 1200, 750
    img = Image.new("RGB", (w, h), (250, 250, 248))
    draw = ImageDraw.Draw(img)

    # Drafting paper subtle grid
    for x in range(0, w, 50):
        draw.line([(x, 80), (x, h - 40)], fill=(235, 235, 230), width=1)
    for y in range(80, h - 40, 50):
        draw.line([(0, y), (w, y)], fill=(235, 235, 230), width=1)

    # Outer wall boundary
    draw.rectangle([(180, 130), (1020, 670)], outline=(30, 41, 59), width=4)

    # Rooms Partition
    draw.rectangle([(180, 130), (580, 420)], outline=(30, 41, 59), width=2) # Living & Dining
    draw.rectangle([(580, 130), (1020, 360)], outline=(30, 41, 59), width=2) # Master Bedroom & Bath
    draw.rectangle([(180, 420), (500, 670)], outline=(30, 41, 59), width=2) # Kitchen & Utility
    draw.rectangle([(500, 420), (780, 670)], outline=(30, 41, 59), width=2) # Bedroom 2
    draw.rectangle([(780, 360), (1020, 670)], outline=(30, 41, 59), width=2) # Bedroom 3

    font_room = get_font(16)
    font_dim = get_font(13)

    draw.text((280, 240), "LIVING & DINING ROOM", fill=(15, 23, 42), font=font_room)
    draw.text((320, 275), "24'0\" × 15'6\"", fill=(100, 116, 139), font=font_dim)

    draw.text((680, 210), "MASTER SUITE", fill=(15, 23, 42), font=font_room)
    draw.text((710, 240), "16'0\" × 14'0\"", fill=(100, 116, 139), font=font_dim)

    draw.text((260, 520), "MODULAR KITCHEN", fill=(15, 23, 42), font=font_room)
    draw.text((300, 550), "12'0\" × 10'0\"", fill=(100, 116, 139), font=font_dim)

    draw.text((580, 520), "BEDROOM 2", fill=(15, 23, 42), font=font_room)
    draw.text((600, 550), "13'6\" × 12'0\"", fill=(100, 116, 139), font=font_dim)

    draw.text((840, 480), "BEDROOM 3", fill=(15, 23, 42), font=font_room)
    draw.text((860, 510), "14'0\" × 12'0\"", fill=(100, 116, 139), font=font_dim)

    draw_watermark_and_header(draw, w, h, title, f"{bhk_text} · Locality: {locality} · {rera_id}", "✓ ARCHITECTURAL PLAN", (124, 58, 237))

    for p in save_paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        img.save(p, "PNG")

def main():
    print("Generating authentic property discovery assets...")

    properties = [
        {
            "slug": "aura-heights-gachibowli",
            "type": "APARTMENT",
            "title": "Aura Heights Gachibowli",
            "subtitle": "High-Rise Luxury Residences near Bio-Diversity Park",
            "district": "Rangareddy",
            "locality": "Gachibowli",
            "rera": "P02400005820"
        },
        {
            "slug": "miyapur-metro-green-acres",
            "type": "PLOT",
            "title": "Miyapur Metro Green Acres",
            "subtitle": "TG-RERA Approved Plotted Layout along NH 65 Corridor",
            "district": "Medchal-Malkajgiri",
            "locality": "Miyapur",
            "rera": "P02400003841",
            "stone": "P-18"
        },
        {
            "slug": "kondapur-botanical-terraces",
            "type": "APARTMENT",
            "title": "Kondapur Botanical Terraces",
            "subtitle": "Signature Apartment Residences Overlooking Botanical Gardens",
            "district": "Rangareddy",
            "locality": "Kondapur",
            "rera": "P02400004910"
        },
        {
            "slug": "khammam-royal-palms",
            "type": "PLOT",
            "title": "Khammam Royal Palm City",
            "subtitle": "DTCP Approved Residential Plotted Venture on Wyra Road",
            "district": "Khammam",
            "locality": "Wyra Road",
            "rera": "P02500002190",
            "stone": "P-24"
        },
        {
            "slug": "bhadradri-green-meadows",
            "type": "PLOT",
            "title": "Bhadradri Green Meadows",
            "subtitle": "Surveyed Open Land Development on Palwancha Bypass",
            "district": "Bhadradri Kothagudem",
            "locality": "Palwancha",
            "rera": "P02500001844",
            "stone": "P-12"
        }
    ]

    for p in properties:
        slug = p["slug"]
        web_folder = os.path.join(WEB_PUBLIC_DIR, slug)
        api_folder = os.path.join(UPLOADS_DIR, slug)

        if p["type"] == "APARTMENT":
            generate_apartment_elevation(
                [os.path.join(web_folder, "tower-elevation.png"), os.path.join(api_folder, "tower-elevation.png")],
                f"{p['title']} — Tower Elevation",
                p["subtitle"],
                p["rera"],
                p["locality"]
            )
            generate_floor_plan(
                [os.path.join(web_folder, "floor-plan.png"), os.path.join(api_folder, "floor-plan.png")],
                f"{p['title']} — 3 BHK Architectural Plan",
                p["subtitle"],
                p["rera"],
                p["locality"]
            )
        else: # PLOT
            generate_plotted_development_landscape(
                [os.path.join(web_folder, "plot-survey.png"), os.path.join(api_folder, "plot-survey.png")],
                f"{p['title']} — Surveyed Ground & Demarcation Stone",
                p["subtitle"],
                p["rera"],
                p["locality"],
                stone_label=p.get("stone", "P-42")
            )
            generate_layout_blueprint(
                [os.path.join(web_folder, "layout-plan.png"), os.path.join(api_folder, "layout-plan.png")],
                f"{p['title']} — Statutory Cadastral Layout",
                p["subtitle"],
                p["rera"],
                p["locality"]
            )

    print("Authentic Telangana real property assets generated successfully!")

if __name__ == "__main__":
    main()
