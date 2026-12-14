
import pandas as pd
from pathlib import Path

# File configuration
ROOT = Path(__file__).resolve().parents[1]

RAW_FILE = ROOT / "data/raw/myntra_product_analysis.csv"
OUTPUT_FILE = ROOT / "data/processed/myntra_products_cleaned.csv"

CHUNK_SIZE = 25000

OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

URL_PATTERN = (
    r"^https://www[.]myntra[.]com/"
    r"[^/]+/[^/]+/[^/]+/[0-9]+/buy/?$"
)

REQUIRED_COLUMNS = [
    "id",
    "name",
    "img",
    "price",
    "mrp",
    "rating",
    "ratingTotal",
    "seller",
    "purl"
]

FINAL_COLUMNS = [
    "id",
    "myntra_id",
    "name",
    "brand",
    "category",
    "description",
    "image_url",
    "product_url",
    "price",
    "mrp",
    "discount",
    "rating",
    "rating_total",
    "seller"
]


def preprocess_data():

    processed_chunks = []

    total_records = 0
    invalid_urls = 0
    invalid_records = 0

    print("Starting data preprocessing...")

    for chunk in pd.read_csv(
        RAW_FILE,
        usecols=REQUIRED_COLUMNS,
        chunksize=CHUNK_SIZE
    ):

        total_records += len(chunk)

        # 1. Rename CSV columns
        chunk.rename(
            columns={
                "ratingTotal": "rating_total",
                "purl": "product_url"
            },
            inplace=True
        )

        # 2. Validate product URLs
        valid_urls = chunk["product_url"].str.match(
            URL_PATTERN,
            na=False
        )

        invalid_urls += int((~valid_urls).sum())

        chunk = chunk.loc[valid_urls].copy()

        # 3. Extract product features
        url_parts = chunk["product_url"].str.split("/")

        chunk["category"] = url_parts.str[3]

        chunk["brand"] = (
            url_parts.str[4]
            .str.replace(r"-+", " ", regex=True)
            .str.strip()
        )

        chunk["description"] = (
            url_parts.str[5]
            .str.replace(r"-+", " ", regex=True)
            .str.strip()
        )

        chunk["myntra_id"] = url_parts.str[6]

        # 4. Extract single image URL
        chunk["image_url"] = (
            chunk["img"]
            .str.split(";", n=1)
            .str[0]
            .str.strip()
        )

        # 5. Clean text columns
        chunk["name"] = chunk["name"].str.strip()
        chunk["seller"] = chunk["seller"].str.strip()

        # 6. Convert numeric columns
        numeric_columns = [
            "price",
            "mrp",
            "rating",
            "rating_total"
        ]

        for column in numeric_columns:
            chunk[column] = pd.to_numeric(
                chunk[column],
                errors="coerce"
            )

        # 7. Validate product prices
        valid_prices = (
            (chunk["price"] > 0)
            & (chunk["mrp"] > 0)
            & (chunk["price"] <= chunk["mrp"])
        )

        # 8. Validate ratings
        valid_ratings = (
            chunk["rating"].between(0, 5)
            & (chunk["rating_total"] >= 0)
        )

        # 9. Validate product names
        valid_names = (
            chunk["name"].notna()
            & chunk["name"].ne("")
        )

        valid_rows = (
            valid_prices
            & valid_ratings
            & valid_names
        )

        invalid_records += int((~valid_rows).sum())

        chunk = chunk.loc[valid_rows].copy()

        # 10. Recalculate discount percentage
        chunk["discount"] = (
            (
                (chunk["mrp"] - chunk["price"])
                / chunk["mrp"]
            ) * 100
        ).round().astype(int)

        # 11. Select final columns
        chunk = chunk[FINAL_COLUMNS]

        processed_chunks.append(chunk)

        print(f"Processed {total_records:,} records")

    # 12. Combine processed chunks
    df = pd.concat(
        processed_chunks,
        ignore_index=True
    )

    processed_chunks.clear()

    # 13. Sort records for deduplication
    df.sort_values(
        by=["rating_total", "id"],
        ascending=[False, True],
        inplace=True
    )

    before_deduplication = len(df)

    # 14. Remove duplicate products
    df.drop_duplicates(
        subset=["myntra_id"],
        keep="first",
        inplace=True
    )

    duplicate_records = before_deduplication - len(df)

    # 15. Reset dataframe index
    df.reset_index(drop=True, inplace=True)

    # 16. Export cleaned dataset
    df.to_csv(OUTPUT_FILE, index=False)

    # 17. Calculate file sizes
    raw_size = RAW_FILE.stat().st_size / (1024 ** 2)

    cleaned_size = OUTPUT_FILE.stat().st_size / (1024 ** 2)

    reduction = (
        (raw_size - cleaned_size) / raw_size
    ) * 100

    # 18. Generate preprocessing report
    print("\n" + "=" * 50)
    print("PREPROCESSING REPORT")
    print("=" * 50)

    print(f"Original records     : {total_records:,}")
    print(f"Invalid URLs         : {invalid_urls:,}")
    print(f"Invalid records      : {invalid_records:,}")
    print(f"Duplicate records    : {duplicate_records:,}")
    print(f"Final records        : {len(df):,}")
    print(f"Total categories     : {df['category'].nunique()}")
    print(f"Total brands         : {df['brand'].nunique()}")
    print(f"Missing values       : {df.isna().sum().sum():,}")

    print("-" * 50)

    print(f"Raw CSV size         : {raw_size:.2f} MB")
    print(f"Cleaned CSV size     : {cleaned_size:.2f} MB")
    print(f"Storage reduction    : {reduction:.2f}%")

    print("=" * 50)

    print(f"\nCleaned dataset saved to:\n{OUTPUT_FILE}")


if __name__ == "__main__":
    preprocess_data()
