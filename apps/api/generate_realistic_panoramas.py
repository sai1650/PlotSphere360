import os
import math
from PIL import Image, ImageDraw, ImageFont

web_public = os.path.abspath(r"C:\Users\gadda\Downloads\Real Estate\plotsphere-ai-360\apps\web\public\ventures")
api_uploads = os.path.abspath(r"C:\Users\gadda\Downloads\Real Estate\plotsphere-ai-360\apps\api\uploads\ventures")

cg_dir = os.path.join(web_public, "celestial-greens")
os.makedirs(cg_dir, exist_ok=True)
os.makedirs(api_uploads, exist_ok=True)

def generate_equirectangular_panorama(
    filepath,
    title,
    location_name,
    plot_label=None,
    has_boundary_stone=True,
    road_orientation="FRONT"
):
    """
    Generates a true 2:1 equirectangular spherical panorama (2048x1024).
    Simulates a 360-degree cylindrical projection:
    - Y = 0 to 512: Sky and horizon (elevation +90 to 0)
    - Y = 512 to 1024: Terrain, internal road, boundary stones, red soil (elevation 0 to -90)
    - X = 0 to 2048: 360 degrees of azimuth (0 = East, 512 = North, 1024 = West, 1536 = South)
    """
    width, height = 2048, 1024
    img = Image.new("RGB", (width, height), (135, 185, 230))
    draw = ImageDraw.Draw(img)

    # 1. Sky Gradient (Natural sunny Deccan sky)
    horizon_y = int(height * 0.52)
    for y in range(horizon_y):
        ratio = y / horizon_y
        r = int(105 + (220 - 105) * (ratio ** 1.5))
        g = int(160 + (235 - 160) * (ratio ** 1.5))
        b = int(225 + (245 - 225) * (ratio ** 1.5))
        draw.line([(0, y), (width, y)], fill=(r, g, b))

    # Distant sun glow at azimuth ~120 degrees (X ~ 680)
    sun_x = 680
    for r in range(120, 0, -2):
        alpha = int(255 * (1 - r / 120))
        draw.ellipse([sun_x - r, horizon_y - 180 - r // 2, sun_x + r, horizon_y - 180 + r // 2], fill=(255, 250, 220))

    # 2. Distant Horizon (Low Deccan hills, green tree line: neem, tamarind, eucalyptus)
    for x in range(width):
        hill1 = int(math.sin(x * 0.008) * 18 + math.cos(x * 0.015) * 12)
        hill2 = int(math.sin(x * 0.02) * 8 + math.cos(x * 0.005) * 22)
        base_h = horizon_y - 30 + hill1
        draw.line([(x, base_h), (x, horizon_y)], fill=(120, 145, 125))
        # Treeline clusters
        tree_h = horizon_y - 16 + hill2
        draw.line([(x, tree_h), (x, horizon_y)], fill=(65, 95, 60))

    # 3. Ground Terrain (Authentic Telangana red loam soil, gravel, surveyed open land)
    for y in range(horizon_y, height):
        ratio = (y - horizon_y) / (height - horizon_y)
        # Red gravel earth color grading
        r = int(185 - 45 * ratio + (math.sin(y * 0.1) * 6))
        g = int(115 - 35 * ratio + (math.cos(y * 0.1) * 4))
        b = int(80 - 25 * ratio)
        draw.line([(0, y), (width, y)], fill=(max(0, r), max(0, g), max(0, b)))

    # 4. Internal Road (40ft or 60ft blacktop asphalt road with concrete kerbs)
    # Appears spanning across azimuth angles corresponding to road path
    road_y_start = horizon_y + 10
    if road_orientation == "FRONT":
        # Road runs across azimuth 300 deg to 60 deg (left and right of front view)
        road_left = 1200
        road_right = 1950
        # Road asphalt polygon
        draw.polygon([
            (road_left - 100, height),
            (road_left + 150, road_y_start + 40),
            (road_right - 150, road_y_start + 40),
            (road_right + 100, height)
        ], fill=(55, 58, 62), outline=(190, 195, 200), width=4)

        # Kerb stones (alternating white/black or concrete)
        for step in range(12):
            ky = int(road_y_start + 50 + step * 38)
            kw = int(30 + step * 18)
            # Left kerb
            draw.rectangle([road_left + 120 - kw, ky, road_left + 130 - kw + 20, ky + 25], fill=(230, 230, 225), outline=(100, 100, 100))
            # Right kerb
            draw.rectangle([road_right - 140 + kw, ky, road_right - 130 + kw + 20, ky + 25], fill=(230, 230, 225), outline=(100, 100, 100))

        # Center dashed yellow line
        for step in range(8):
            cy = int(road_y_start + 70 + step * 60)
            ch = int(25 + step * 8)
            cx = (road_left + road_right) // 2
            draw.rectangle([cx - 4, cy, cx + 4, cy + ch], fill=(235, 190, 30))

        # Solar Streetlight Pole along road
        pole_x = road_left + 60
        draw.rectangle([pole_x - 3, horizon_y - 120, pole_x + 3, horizon_y + 140], fill=(200, 205, 210), outline=(80, 80, 80))
        # Solar panel & LED luminaire
        draw.polygon([(pole_x - 22, horizon_y - 130), (pole_x + 22, horizon_y - 135), (pole_x + 18, horizon_y - 125), (pole_x - 26, horizon_y - 120)], fill=(30, 45, 75))
        draw.rectangle([pole_x + 2, horizon_y - 118, pole_x + 26, horizon_y - 108], fill=(255, 255, 240), outline=(100, 100, 100))

    elif road_orientation == "ENTRANCE":
        # Monumental Entrance Arch at front (azimuth 0 to 45 deg, X ~ 100 to 700)
        arch_x1, arch_x2 = 250, 750
        # Stone pylons
        draw.rectangle([arch_x1, horizon_y - 220, arch_x1 + 80, horizon_y + 80], fill=(225, 220, 210), outline=(70, 65, 60), width=3)
        draw.rectangle([arch_x2 - 80, horizon_y - 220, arch_x2, horizon_y + 80], fill=(225, 220, 210), outline=(70, 65, 60), width=3)
        # Overhead monumental beam
        draw.rectangle([arch_x1 - 20, horizon_y - 240, arch_x2 + 20, horizon_y - 180], fill=(23, 107, 77), outline=(255, 255, 255), width=2)
        # Security cabin
        draw.rectangle([arch_x1 + 90, horizon_y - 90, arch_x1 + 180, horizon_y + 70], fill=(245, 245, 240), outline=(80, 80, 80), width=2)
        # Boom barrier
        draw.line([(arch_x1 + 180, horizon_y + 20), (arch_x2 - 100, horizon_y + 20)], fill=(230, 40, 40), width=6)
        # Broad 60ft Boulevard extending forward
        draw.polygon([(arch_x1, horizon_y + 80), (arch_x2, horizon_y + 80), (arch_x2 + 200, height), (arch_x1 - 200, height)], fill=(60, 62, 66))

    # 5. Boundary Demarcation Stones (Authentic Indian Plotted Development signature)
    if has_boundary_stone:
        # Corner Boundary Stone 1 (Front Corner of Plot)
        s1_x, s1_y = 620, height - 260
        # White concrete rectangular stone
        draw.polygon([(s1_x - 35, s1_y), (s1_x + 35, s1_y), (s1_x + 45, s1_y + 160), (s1_x - 45, s1_y + 160)], fill=(245, 245, 240), outline=(120, 120, 115), width=3)
        # Yellow painted top cap
        draw.polygon([(s1_x - 35, s1_y), (s1_x + 35, s1_y), (s1_x + 38, s1_y + 35), (s1_x - 38, s1_y + 35)], fill=(235, 195, 25), outline=(140, 110, 10), width=2)
        # Stenciled Plot Number in black
        label = plot_label or "P-42"
        draw.rectangle([s1_x - 30, s1_y + 55, s1_x + 30, s1_y + 110], fill=(245, 245, 240))
        draw.text((s1_x - 22, s1_y + 65), label, fill=(15, 15, 15))

        # Corner Boundary Stone 2 (Rear / Side Corner)
        s2_x, s2_y = 1040, height - 380
        draw.polygon([(s2_x - 18, s2_y), (s2_x + 18, s2_y), (s2_x + 22, s2_y + 90), (s2_x - 22, s2_y + 90)], fill=(240, 240, 235), outline=(130, 130, 125), width=2)
        draw.polygon([(s2_x - 18, s2_y), (s2_x + 18, s2_y), (s2_x + 20, s2_y + 20), (s2_x - 20, s2_y + 20)], fill=(235, 195, 25))

        # Perimeter surveyor pegs (red-topped wooden pegs along boundary)
        for px, py in [(450, height - 180), (820, height - 290), (950, height - 340)]:
            draw.rectangle([px - 4, py, px + 4, py + 40], fill=(220, 215, 205), outline=(80, 80, 80))
            draw.rectangle([px - 4, py, px + 4, py + 12], fill=(220, 30, 30))

    # 6. Compass Coordinates and RERA Stamp Watermark in Zenith / Nadir
    # In Nadir (very bottom, floor center): Authentic surveyor orientation compass rose
    nadir_y = height - 40
    draw.rectangle([width // 2 - 250, nadir_y - 25, width // 2 + 250, nadir_y + 25], fill=(20, 25, 20), outline=(23, 107, 77), width=2)
    draw.text((width // 2 - 230, nadir_y - 12), f"PlotSphere 360° Survey • {title} • TG-RERA: P02400004921", fill=(255, 255, 255))

    # Save to both web public and api uploads
    for folder in [os.path.dirname(filepath), api_uploads]:
        target = os.path.join(folder, os.path.basename(filepath))
        img.save(target, "PNG", quality=95)
        print(f"Generated 360 Panorama: {target}")

# 1. Generate 360° Panoramas for Walkthrough
generate_equirectangular_panorama(
    os.path.join(cg_dir, "pano_plot_42.png"),
    "Plot #42 Center View (200 sq. yd., East Facing)",
    "Aura Celestial Greens, Mokila",
    plot_label="P-42",
    has_boundary_stone=True,
    road_orientation="FRONT"
)

generate_equirectangular_panorama(
    os.path.join(cg_dir, "pano_entrance.png"),
    "Venture Grand Entrance & Security Gatehouse",
    "Aura Celestial Greens, Mokila",
    plot_label="GATE-01",
    has_boundary_stone=False,
    road_orientation="ENTRANCE"
)

generate_equirectangular_panorama(
    os.path.join(cg_dir, "pano_main_junction.png"),
    "60ft Boulevard Alpha & 40ft Internal Avenue Cross-Junction",
    "Aura Celestial Greens, Mokila",
    plot_label="JUNCTION",
    has_boundary_stone=True,
    road_orientation="FRONT"
)

generate_equirectangular_panorama(
    os.path.join(cg_dir, "pano_plot_01.png"),
    "Plot #01 Corner Parcel (200 sq. yd., North-East Facing)",
    "Aura Celestial Greens, Mokila",
    plot_label="P-01",
    has_boundary_stone=True,
    road_orientation="FRONT"
)

print("All realistic 360° panoramas successfully generated!")
