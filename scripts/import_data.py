
import os
import psycopg2
from pathlib import Path
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]

load_dotenv(ROOT / "server/.env")

DATABASE_URL = os.getenv("DATABASE_URL")

CSV_FILE = (
    ROOT / "data/processed/myntra_products_cleaned.csv"
)

if not DATABASE_URL:
    raise ValueError("DATABASE_URL is missing.")

COPY_QUERY = """
COPY products (
    id,
    myntra_id,
    name,
    brand,
    category,
    description,
    image_url,
    product_url,
    price,
    mrp,
    discount,
    rating,
    rating_total,
    seller
)
FROM STDIN
WITH (
    FORMAT CSV,
    HEADER TRUE
);
"""


def import_data():

    conn = psycopg2.connect(DATABASE_URL)

    try:
        with conn.cursor() as cursor:

            cursor.execute("SELECT COUNT(*) FROM products;")

            if cursor.fetchone()[0] != 0:
                raise ValueError(
                    "Products table is not empty."
                )

            print("Connected to PostgreSQL.")
            print("Starting bulk data import...")

            with open(
                CSV_FILE,
                "r",
                encoding="utf-8",
                newline=""
            ) as file:

                cursor.copy_expert(COPY_QUERY, file)

            cursor.execute("SELECT COUNT(*) FROM products;")

            total_records = cursor.fetchone()[0]

        conn.commit()

        print("Data imported successfully.")
        print(f"Total records: {total_records:,}")

    except Exception as e:

        conn.rollback()
        print(f"Import failed: {e}")
        raise

    finally:

        conn.close()
        print("Database connection closed.")


if __name__ == "__main__":
    import_data()
