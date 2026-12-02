import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), "plotsphere.db")
conn = sqlite3.connect(db_path)
cur = conn.cursor()

def add_col_if_missing(table, col, col_type):
    cur.execute(f"PRAGMA table_info({table})")
    cols = [r[1] for r in cur.fetchall()]
    if col not in cols:
        cur.execute(f"ALTER TABLE {table} ADD COLUMN {col} {col_type}")
        print(f"Added {col} to {table}")
    else:
        print(f"{col} already in {table}")

add_col_if_missing("venture_media", "plot_id", "VARCHAR(36)")
add_col_if_missing("venture_media", "media_type", "VARCHAR(50) DEFAULT 'STANDARD_IMAGE'")
add_col_if_missing("venture_media", "hotspots", "JSON")
add_col_if_missing("venture_media", "pitch", "FLOAT DEFAULT 0.0")
add_col_if_missing("venture_media", "yaw", "FLOAT DEFAULT 0.0")

add_col_if_missing("plots", "panorama_id", "VARCHAR(36)")

conn.commit()
conn.close()
print("360 Panorama DB migration completed successfully!")
