import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), "plotsphere.db")

def migrate():
    print(f"Connecting to database: {db_path}")
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Columns to add to 'ventures'
    venture_cols = [
        ("district", "TEXT"),
        ("locality", "TEXT"),
        ("property_type", "TEXT DEFAULT 'PLOTTED_VENTURE'"),
        ("google_place_id", "TEXT"),
        ("street_view_available", "INTEGER DEFAULT 0"),
        ("street_view_pano_id", "TEXT"),
        ("street_view_coords", "TEXT"),
        ("price_range_min", "REAL"),
        ("price_range_max", "REAL"),
        ("price_per_unit", "REAL"),
        ("unit_measure", "TEXT DEFAULT 'sq. yd.'"),
        ("developer_name", "TEXT"),
        ("developer_phone", "TEXT"),
        ("developer_email", "TEXT"),
        ("units_summary", "TEXT")
    ]

    cursor.execute("PRAGMA table_info(ventures)")
    existing_venture_cols = [row[1] for row in cursor.fetchall()]

    for col_name, col_type in venture_cols:
        if col_name not in existing_venture_cols:
            print(f"Adding column '{col_name}' to ventures...")
            cursor.execute(f"ALTER TABLE ventures ADD COLUMN {col_name} {col_type}")

    # Columns to add to 'plots'
    plot_cols = [
        ("unit_type", "TEXT DEFAULT 'PLOT'"),
        ("bhk", "INTEGER"),
        ("floor_number", "INTEGER"),
        ("built_up_area_sq_ft", "REAL")
    ]

    cursor.execute("PRAGMA table_info(plots)")
    existing_plot_cols = [row[1] for row in cursor.fetchall()]

    for col_name, col_type in plot_cols:
        if col_name not in existing_plot_cols:
            print(f"Adding column '{col_name}' to plots...")
            cursor.execute(f"ALTER TABLE plots ADD COLUMN {col_name} {col_type}")

    # Columns to add to 'venture_media'
    media_cols = [
        ("attribution", "TEXT"),
        ("google_photo_reference", "TEXT"),
        ("is_street_view", "INTEGER DEFAULT 0")
    ]

    cursor.execute("PRAGMA table_info(venture_media)")
    existing_media_cols = [row[1] for row in cursor.fetchall()]

    for col_name, col_type in media_cols:
        if col_name not in existing_media_cols:
            print(f"Adding column '{col_name}' to venture_media...")
            cursor.execute(f"ALTER TABLE venture_media ADD COLUMN {col_name} {col_type}")

    conn.commit()
    conn.close()
    print("Database migration for Telangana Property Discovery completed successfully!")

if __name__ == "__main__":
    migrate()
