import pandas as pd
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

FILE = ROOT / "data/processed/myntra_products_cleaned.csv"

df = pd.read_csv(
    FILE,
    dtype={"myntra_id": str}
)

checks = {
    "Missing values": df.isna().sum().sum(),
    "Duplicate database IDs": df["id"].duplicated().sum(),
    "Duplicate Myntra IDs": df["myntra_id"].duplicated().sum(),
    "Invalid prices": (df["price"] <= 0).sum(),
    "Invalid MRP": (df["mrp"] < df["price"]).sum(),
    "Invalid discounts": (~df["discount"].between(0, 100)).sum(),
    "Invalid ratings": (~df["rating"].between(0, 5)).sum(),
    "Invalid rating counts": (df["rating_total"] < 0).sum(),
    "Empty names": df["name"].str.strip().eq("").sum()
}

print("DATA VALIDATION REPORT")
print("-" * 50)

for name, count in checks.items():
    status = "PASS" if count == 0 else "FAIL"
    print(f"{name}: {count} [{status}]")

print("-" * 50)
print(f"Total records: {len(df):,}")
print(f"Total columns: {len(df.columns)}")

if all(count == 0 for count in checks.values()):
    print("Dataset validation successful.")
else:
    raise ValueError("Dataset validation failed.")