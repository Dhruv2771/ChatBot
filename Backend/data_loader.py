import pandas as pd
import re


def extract_price(value):
    if pd.isna(value):
        return None
    value = str(value).replace(',', '').replace('₹', '').replace('$', '').strip()
    match = re.search(r'[\d.]+', value)
    return float(match.group()) if match else None


def load_flipkart_data(path="merged_flipkart_data.csv"):
    print(f"  Reading {path}...")
    df = pd.read_csv(path, low_memory=False)

    df["price_numeric"] = df["price"].apply(extract_price)

    df["search_text"] = (
        df["product_name"].fillna("").astype(str) + " " +
        df["brand"].fillna("").astype(str) + " " +
        df["category"].fillna("").astype(str) + " " +
        df["description"].fillna("").astype(str)
    ).str.lower().str.strip().str[:800]

    df["source"] = "Flipkart"

    if "url" not in df.columns:
        for col in ["product_url", "productURL", "link"]:
            if col in df.columns:
                df.rename(columns={col: "url"}, inplace=True)
                break
    if "url" not in df.columns:
        df["url"] = ""

    before = len(df)
    df = df[df["price_numeric"].notna() & (df["price_numeric"] > 0)]
    df = df[df["product_name"].notna()]
    df = df.reset_index(drop=True)
    print(f"  Flipkart: {len(df):,} products ready (dropped {before - len(df):,} bad rows)")
    return df


def load_amazon_data(path="amazon_dataset (1).csv"):
    print(f"  Reading {path}...")
    df = pd.read_csv(path, low_memory=False)

    if "discount_pct.1" in df.columns:
        df = df.drop(columns=["discount_pct.1"])

    df["price_numeric"] = df["price"].apply(extract_price)

    df["search_text"] = (
        df["product_name"].fillna("").astype(str) + " " +
        df["brand"].fillna("").astype(str) + " " +
        df["category"].fillna("").astype(str) + " " +
        df["description"].fillna("").astype(str)
    ).str.lower().str.strip().str[:800]

    df["source"] = "Amazon"

    if "url" not in df.columns:
        for col in ["product_url", "productURL", "link"]:
            if col in df.columns:
                df.rename(columns={col: "url"}, inplace=True)
                break
    if "url" not in df.columns:
        df["url"] = ""

    before = len(df)
    df = df[df["price_numeric"].notna() & (df["price_numeric"] > 0)]
    df = df[df["product_name"].notna()]
    df = df.reset_index(drop=True)
    print(f"  Amazon: {len(df):,} products ready (dropped {before - len(df):,} bad rows)")
    return df