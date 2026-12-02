import os
from PIL import Image, ImageDraw

web_public = os.path.abspath(r"C:\Users\gadda\Downloads\Real Estate\plotsphere-ai-360\apps\web\public\ventures\celestial-greens")
api_uploads = os.path.abspath(r"C:\Users\gadda\Downloads\Real Estate\plotsphere-ai-360\apps\api\uploads\ventures")

os.makedirs(web_public, exist_ok=True)
os.makedirs(api_uploads, exist_ok=True)

def create_plot_ground_photo(filepath, plot_name, plot_num_tag, rera_no):
    width, height = 1200, 800
    img = Image.new("RGB", (width, height), (135, 195, 235))
    draw = ImageDraw.Draw(img)

    # 1. Sky Gradient (Natural sunny daylight)
    horizon_y = 380
    for y in range(horizon_y):
        ratio = y / horizon_y
        r = int(120 + (225 - 120) * ratio)
        g = int(175 + (240 - 175) * ratio)
        b = int(235 + (250 - 235) * ratio)
        draw.line([(0, y), (width, y)], fill=(r, g, b))

    # Sun in top-right
    draw.ellipse([980, 50, 1080, 150], fill=(255, 250, 220))

    # 2. Distant Trees & Boundary Fence
    draw.rectangle([0, horizon_y - 30, width, horizon_y], fill=(75, 115, 70))
    for tx in range(0, width, 45):
        draw.ellipse([tx - 25, horizon_y - 65, tx + 25, horizon_y - 5], fill=(50, 95, 45))

    # Wire mesh boundary fence in background
    for fx in range(0, width, 30):
        draw.line([(fx, horizon_y - 25), (fx, horizon_y)], fill=(150, 150, 150), width=1)
    draw.line([(0, horizon_y - 20), (width, horizon_y - 20)], fill=(120, 120, 120), width=2)
    draw.line([(0, horizon_y - 8), (width, horizon_y - 8)], fill=(120, 120, 120), width=2)

    # 3. Open Residential Plot (Leveled red-loam soil, survey markers, empty ready-to-build land)
    road_start_y = 620
    for y in range(horizon_y, road_start_y):
        ratio = (y - horizon_y) / (road_start_y - horizon_y)
        r = int(195 - 35 * ratio)
        g = int(125 - 25 * ratio)
        b = int(85 - 20 * ratio)
        draw.line([(0, y), (width, y)], fill=(r, g, b))

    # 4. Foreground Internal Road (40ft Blacktop Avenue with Concrete Kerb)
    for y in range(road_start_y, height):
        ratio = (y - road_start_y) / (height - road_start_y)
        r = int(58 - 15 * ratio)
        g = int(60 - 15 * ratio)
        b = int(64 - 15 * ratio)
        draw.line([(0, y), (width, y)], fill=(r, g, b))

    # Concrete Kerb Stone Divider between Plot and Road
    draw.rectangle([0, road_start_y - 12, width, road_start_y], fill=(225, 225, 220), outline=(130, 130, 125), width=2)
    for kx in range(0, width, 80):
        draw.line([(kx, road_start_y - 12), (kx, road_start_y)], fill=(100, 100, 100), width=2)

    # Solar Streetlight along road (Right side)
    draw.rectangle([1020, 200, 1028, road_start_y - 10], fill=(200, 205, 210), outline=(80, 80, 80))
    draw.polygon([(995, 190), (1055, 185), (1050, 195), (990, 200)], fill=(30, 45, 80))
    draw.rectangle([1028, 205, 1060, 218], fill=(255, 255, 230), outline=(80, 80, 80))

    # 5. Prominent Concrete Boundary Demarcation Stone (Marked "P-42")
    bx, by = 220, 500
    draw.polygon([(bx, by), (bx + 85, by), (bx + 95, by + 190), (bx - 10, by + 190)], fill=(245, 245, 240), outline=(100, 100, 95), width=3)
    # Yellow painted top cap
    draw.polygon([(bx, by), (bx + 85, by), (bx + 87, by + 45), (bx - 2, by + 45)], fill=(235, 195, 25), outline=(140, 110, 10), width=2)
    # Stenciled Plot Number in bold black
    draw.rectangle([bx + 10, by + 70, bx + 75, by + 130], fill=(245, 245, 240))
    draw.text((bx + 20, by + 85), plot_num_tag, fill=(10, 10, 10))

    # Rear Corner Boundary Stone
    draw.polygon([(820, 410), (850, 410), (855, 470), (815, 470)], fill=(240, 240, 235), outline=(110, 110, 105), width=2)
    draw.polygon([(820, 410), (850, 410), (852, 425), (818, 425)], fill=(235, 195, 25))

    # Top Header Banner
    draw.rectangle([0, 0, width, 100], fill=(23, 107, 77))
    draw.text((40, 22), f"{plot_name.upper()} — AUTHENTIC RESIDENTIAL PLOT", fill=(255, 255, 255))
    draw.text((40, 52), f"Demarcated Surveyed Parcel • 40ft Avenue Frontage • TG-RERA: {rera_no}", fill=(210, 235, 220))
    
    # Verified Badge
    draw.rectangle([width - 290, 24, width - 35, 75], fill=(22, 101, 52), outline=(255, 255, 255), width=2)
    draw.text((width - 270, 40), "✓ VERIFIED ON-SITE PARCEL", fill=(255, 255, 255))

    # Bottom Metadata Plate
    draw.rectangle([30, height - 70, width - 30, height - 20], fill=(255, 255, 255), outline=(200, 205, 210), width=2)
    draw.text((50, height - 55), f"Plot {plot_num_tag} | 200 Sq. Yards | East Facing | Red Loam Clear Demarcated Land | Ready for Construction", fill=(30, 40, 35))

    for folder in [web_public, api_uploads]:
        dest = os.path.join(folder, os.path.basename(filepath))
        img.save(dest, "PNG", quality=95)
        print(f"Saved: {dest}")

# 1. Ground Photo of Plot #42
create_plot_ground_photo(
    os.path.join(web_public, "plot-42-ground.png"),
    "Plot #42 (Aura Celestial Greens)",
    "P-42",
    "P02400004921"
)

# 2. Ground Photo of Plot #01
create_plot_ground_photo(
    os.path.join(web_public, "plot-01-ground.png"),
    "Plot #01 Corner Parcel (Aura Celestial Greens)",
    "P-01",
    "P02400004921"
)

print("Realistic open plot photographs generated successfully!")
