import sqlite3
from textwrap import shorten
import sys
sys.stdout.reconfigure(encoding="utf-8")



DB_PATH = r"C:\Users\musab\Downloads\Liya_Bites\backend\db.sqlite3"


def pretty_print_table(columns, rows, max_width=30):
    rows = [
        [shorten(str(cell), width=max_width, placeholder="...") for cell in row]
        for row in rows
    ]

    col_widths = [
        max(len(str(col)), max(len(str(row[i])) for row in rows) if rows else len(col))
        for i, col in enumerate(columns)
    ]

    row_format = " | ".join(f"{{:<{w}}}" for w in col_widths)

    print(row_format.format(*columns))
    print("-" * (sum(col_widths) + 3 * (len(columns) - 1)))

    for row in rows:
        print(row_format.format(*row))


conn = sqlite3.connect(DB_PATH)
cur = conn.cursor()


cur.execute("SELECT name FROM sqlite_master WHERE type='table';")
tables = cur.fetchall()

if not tables:
    print("No tables found in the database.")
    conn.close()
    exit()

print("\n=== ALL TABLES FOUND ===")
for t in tables:
    print("•", t[0])


for table in tables:
    table_name = table[0]
    print(f"\n\n==== TABLE: {table_name} ====")

    cur.execute(f"PRAGMA table_info({table_name});")
    columns = [col[1] for col in cur.fetchall()]
    print("Columns:", columns)

    cur.execute(f"SELECT * FROM {table_name}")
    rows = cur.fetchall()

    print(f"Total rows: {len(rows)}")

    if rows:
        print("\n-- DATA --")
        pretty_print_table(columns, rows)
    else:
        print("(Table is empty)")

conn.close()
