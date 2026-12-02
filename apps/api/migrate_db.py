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

add_col_if_missing('ventures', 'country', 'VARCHAR(100) DEFAULT "India"')
add_col_if_missing('ventures', 'latitude', 'FLOAT')
add_col_if_missing('ventures', 'longitude', 'FLOAT')
add_col_if_missing('ventures', 'entrance_latitude', 'FLOAT')
add_col_if_missing('ventures', 'entrance_longitude', 'FLOAT')
add_col_if_missing('ventures', 'rera_number', 'VARCHAR(100)')
add_col_if_missing('ventures', 'landmarks', 'JSON')

add_col_if_missing('plots', 'currency', 'VARCHAR(10) DEFAULT "INR"')
add_col_if_missing('plots', 'boundary_geo', 'JSON')

conn.commit()
conn.close()
print("Schema successfully migrated!")
