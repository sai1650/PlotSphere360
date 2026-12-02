import math
from PIL import Image, ImageDraw, ImageFilter

def create_architectural_hero():
    width = 2560
    height = 1200
    img = Image.new("RGBA", (width, height), (0, 0, 0, 255))
    draw = ImageDraw.Draw(img)

    # 1. Sky Gradient - Soft Warm Golden Hour / Dusk
    # From soft dusty teal-slate at top to warm amber/ivory peach at horizon
    for y in range(height):
        ratio = y / height
        if ratio < 0.55:
            # Sky
            t = ratio / 0.55
            # Soft slate azure to warm golden ivory
            r = int(140 + t * (235 - 140))
            g = int(175 + t * (210 - 175))
            b = int(195 + t * (190 - 195))
        else:
            # Ground / Horizon blend
            t = (ratio - 0.55) / 0.45
            r = int(235 - t * 180)
            g = int(210 - t * 140)
            b = int(190 - t * 130)
        draw.line([(0, y), (width, y)], fill=(r, g, b, 255))

    # Soft glowing sun bloom on the horizon
    sun_x = int(width * 0.72)
    sun_y = int(height * 0.48)
    for radius in range(400, 0, -10):
        alpha = int(35 * (1 - radius / 400))
        draw.ellipse([sun_x - radius, sun_y - radius, sun_x + radius, sun_y + radius],
                     fill=(255, 230, 190, alpha))

    # 2. Distant tree canopy & hills in background
    horizon_y = int(height * 0.52)
    hill_points = [(0, horizon_y + 40)]
    for x in range(0, width + 50, 40):
        h = math.sin(x * 0.003) * 35 + math.cos(x * 0.008) * 20
        hill_points.append((x, int(horizon_y + 20 + h)))
    hill_points.extend([(width, height), (0, height)])
    draw.polygon(hill_points, fill=(105, 135, 115, 255))

    # 3. Mid-ground Landscaped Grounds / Lawn
    ground_y = int(height * 0.56)
    draw.rectangle([(0, ground_y), (width, height)], fill=(45, 78, 55, 255))
    # Soft lush grass gradient
    for y in range(ground_y, height):
        t = (y - ground_y) / (height - ground_y)
        r = int(45 + t * 25)
        g = int(78 + t * 45)
        b = int(55 + t * 25)
        draw.line([(0, y), (width, y)], fill=(r, g, b, 255))

    # 4. Modern Architectural Pavilion (Contemporary Cantilevered Residence)
    # Left & Center: Travertine Stone Massing, Cantilevered Upper Floor, Large Glass Panes
    b_left = int(width * 0.38)
    b_right = int(width * 0.88)
    b_top = int(height * 0.32)
    b_bottom = int(height * 0.72)

    # Cast shadow on ground
    draw.polygon([
        (b_left - 100, b_bottom + 80),
        (b_right + 80, b_bottom + 40),
        (b_right, b_bottom),
        (b_left, b_bottom)
    ], fill=(25, 45, 32, 160))

    # Ground Floor Terrace / Travertine Plinth
    plinth_top = int(height * 0.68)
    plinth_bottom = int(height * 0.73)
    draw.polygon([
        (b_left - 60, plinth_bottom),
        (b_right + 40, plinth_bottom),
        (b_right + 30, plinth_top),
        (b_left - 50, plinth_top)
    ], fill=(215, 210, 198, 255))

    # Ground floor glass pavilion & warm interior glow
    draw.rectangle([(b_left, int(height * 0.50)), (b_right - 60, plinth_top)], fill=(28, 38, 42, 255))
    # Warm glowing interior lights
    for i in range(5):
        gx1 = b_left + 40 + i * 220
        gx2 = gx1 + 180
        if gx2 < b_right - 80:
            draw.rectangle([(gx1, int(height * 0.52)), (gx2, plinth_top - 10)], fill=(255, 220, 160, 190))
            # Glass mullions / frames
            draw.rectangle([(gx1, int(height * 0.52)), (gx2, plinth_top - 10)], outline=(40, 50, 55, 255), width=4)

    # Upper Floor Cantilevered Volume (Modern White Stucco & Teak Louvers)
    up_left = int(width * 0.32)
    up_right = int(width * 0.78)
    up_top = int(height * 0.30)
    up_bottom = int(height * 0.52)

    # Main upper box
    draw.rectangle([(up_left, up_top), (up_right, up_bottom)], fill=(245, 245, 242, 255))
    draw.rectangle([(up_left, up_top), (up_right, up_bottom)], outline=(210, 210, 205, 255), width=2)

    # Teak wood accent louver panel on left of upper box
    teak_x1 = up_left + 30
    teak_x2 = up_left + 260
    draw.rectangle([(teak_x1, up_top + 20), (teak_x2, up_bottom - 20)], fill=(168, 105, 62, 255))
    for sl in range(up_top + 25, up_bottom - 20, 12):
        draw.line([(teak_x1, sl), (teak_x2, sl)], fill=(125, 75, 42, 255), width=3)

    # Upper floor master balcony / glass window
    glass_x1 = teak_x2 + 30
    glass_x2 = up_right - 40
    draw.rectangle([(glass_x1, up_top + 20), (glass_x2, up_bottom - 20)], fill=(35, 52, 60, 255))
    draw.rectangle([(glass_x1 + 15, up_top + 30), (glass_x2 - 15, up_bottom - 30)], fill=(255, 235, 195, 170))
    # Thin architectural balcony railing
    draw.line([(glass_x1, up_bottom - 35), (glass_x2, up_bottom - 35)], fill=(180, 190, 195, 255), width=4)

    # Roof slab overhang / modern slim fascia
    fascia_y = up_top - 12
    draw.rectangle([(up_left - 40, fascia_y), (up_right + 30, up_top)], fill=(32, 38, 42, 255))

    # Right side feature stone pillar
    draw.rectangle([(up_right - 40, up_top - 12), (up_right + 20, plinth_top)], fill=(195, 188, 175, 255))

    # 5. Reflecting pool / architectural water feature in foreground right
    pool_x1 = int(width * 0.42)
    pool_x2 = int(width * 0.85)
    pool_y1 = int(height * 0.74)
    pool_y2 = int(height * 0.86)
    # Water basin
    draw.polygon([
        (pool_x1 - 40, pool_y2),
        (pool_x2 + 60, pool_y2),
        (pool_x2, pool_y1),
        (pool_x1, pool_y1)
    ], fill=(42, 75, 88, 240))
    # Pool border
    draw.polygon([
        (pool_x1 - 44, pool_y2 + 4),
        (pool_x2 + 64, pool_y2 + 4),
        (pool_x2 + 2, pool_y1 - 2),
        (pool_x1 - 2, pool_y1 - 2)
    ], outline=(200, 195, 185, 255), width=4)
    # Warm reflections in water
    for rfl in range(pool_y1 + 10, pool_y2, 10):
        t = (rfl - pool_y1) / (pool_y2 - pool_y1)
        draw.line([
            (pool_x1 + int(t * 50) + 40, rfl),
            (pool_x2 - int(t * 50) - 20, rfl)
        ], fill=(235, 195, 140, int(90 * (1 - t))), width=3)

    # 6. Landscaping - Modern Architectural Flora (Palms, Shrubs & Stepping Stones)
    # Garden walkway / stepping pavers
    for st in range(6):
        px = int(width * 0.22 + st * 120)
        py = int(height * 0.76 + st * 55)
        pw = 140 + st * 15
        ph = 35 + st * 5
        draw.polygon([
            (px - pw//2, py),
            (px + pw//2, py),
            (px + pw//2 + 20, py + ph),
            (px - pw//2 - 20, py + ph)
        ], fill=(210, 205, 195, 255), outline=(170, 165, 155, 255), width=2)

    # Architectural Fan Palms & Tropical Plants on sides
    def draw_palm(cx, cy, scale=1.0):
        # Trunk
        draw.line([(cx, cy), (cx + int(15 * scale), cy - int(280 * scale))], fill=(75, 58, 42, 255), width=int(14 * scale))
        top_x = cx + int(15 * scale)
        top_y = cy - int(280 * scale)
        # Fronds
        for angle_deg in range(-120, 130, 25):
            rad = math.radians(angle_deg)
            fx = top_x + int(math.cos(rad) * 160 * scale)
            fy = top_y + int(math.sin(rad) * 110 * scale) + int(abs(math.cos(rad)) * 40 * scale)
            draw.line([(top_x, top_y), (fx, fy)], fill=(32, 68, 42, 255), width=int(6 * scale))

    draw_palm(int(width * 0.12), int(height * 0.72), scale=1.4)
    draw_palm(int(width * 0.18), int(height * 0.68), scale=1.1)
    draw_palm(int(width * 0.92), int(height * 0.70), scale=1.3)
    draw_palm(int(width * 0.96), int(height * 0.66), scale=1.0)

    # Subtle modern ambient garden lights
    for lx, ly in [(int(width * 0.28), int(height * 0.74)), (int(width * 0.36), int(height * 0.73)), (int(width * 0.86), int(height * 0.75))]:
        draw.rectangle([(lx - 4, ly - 20), (lx + 4, ly)], fill=(40, 45, 48, 255))
        draw.ellipse([lx - 12, ly - 32, lx + 12, ly - 8], fill=(255, 230, 160, 180))

    # Apply soft cinematic atmospheric blur
    blur_layer = img.filter(ImageFilter.GaussianBlur(radius=1.2))

    # Save high-res decorative hero
    out_path = r"c:\Users\gadda\Downloads\Real Estate\plotsphere-ai-360\apps\web\public\images\hero-architecture.png"
    blur_layer.save(out_path, "PNG", optimize=True)
    print(f"Generated architectural hero at {out_path} ({width}x{height})")

if __name__ == "__main__":
    create_architectural_hero()
