import numpy as np
import pandas as pd
import pickle
import os
import re
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

model = SentenceTransformer("all-MiniLM-L6-v2")


def create_embeddings(texts, save_path=None):
    print(f"  Creating embeddings for {len(texts):,} texts...")
    embeddings = model.encode(texts, batch_size=256, show_progress_bar=True)
    if save_path:
        with open(save_path, "wb") as f:
            pickle.dump(embeddings, f)
        print(f"  Saved → {save_path}")
    return embeddings


def get_or_create_embeddings(texts, path, force_recreate=False):
    if os.path.exists(path) and not force_recreate:
        with open(path, "rb") as f:
            emb = pickle.load(f)
        if len(emb) == len(texts):
            print(f"  Loaded embeddings from {path}")
            return emb
        print(f"  Size mismatch — recreating {path}")
    return create_embeddings(texts, save_path=path)


def extract_price_limit(query):
    q = query.lower().replace(",", "").replace("₹", "").replace("rs", "").replace("inr", "")
    m = re.search(r'(?:under|below|less than|upto|up to|max|within)\s*(\d+)', q)
    return int(m.group(1)) if m else None

ACCESSORY_TERMS = [
    "backpack", "laptop bag", "hub", "screen guard", "tempered glass",
    "protector", "back cover", "flip cover", "bumper", "case", "cover",
    "cable", "adapter", "mount", "stand", "skin", "sticker", "decal",
    "pouch", "wallet", "holder", "cleaning kit", "charger", "power bank",
    "sleeve", "cooling pad", "keyboard cover", "mouse pad", "otg", "dongle",
    "insole", "lace", "shoe rack", "shoe box", "deodorizer", "polish",
    "remote cover", "wall bracket", "hdmi", "usb hub", "port", "splitter",
    "strap", "band replacement", "screen cleaner", "lens cap", "memory card",
    "tripod", "filter", "toner", "cartridge", "ink"
]

MAIN_PRODUCT_QUERIES = [
    "phone", "mobile", "smartphone", "samsung", "iphone", "redmi", "oneplus",
    "vivo", "oppo", "realme", "nokia", "motorola",
    "laptop", "notebook", "computer",
    "tv", "television",
    "shoes", "nike", "adidas", "puma", "sneakers", "footwear",
    "sandals", "sandal", "slipper",
    "watch", "smartwatch",
    "earphone", "headphone", "earbuds",
    "tablet", "ipad",
    "camera", "dslr",
    "shirt", "tshirt", "jeans", "kurta", "dress",
]


def is_accessory(name):
    name_lower = name.lower()
    return any(term in name_lower for term in ACCESSORY_TERMS)


def is_main_product_query(query):
    query_lower = query.lower()
    return any(q in query_lower for q in MAIN_PRODUCT_QUERIES)


CATEGORY_KEYWORDS = {
    "phone":      ["smartphone", "mobile phone", "android phone", "iphone", "5g phone", "4g phone"],
    "mobile":     ["smartphone", "mobile phone", "android phone", "iphone"],
    "smartphone": ["smartphone", "mobile phone", "android phone"],
    "samsung":    ["samsung galaxy", "samsung smartphone", "samsung mobile", "samsung phone"],
    "iphone":     ["iphone", "apple iphone"],
    "vivo":       ["vivo smartphone", "vivo mobile", "vivo phone"],
    "oppo":       ["oppo smartphone", "oppo mobile", "oppo phone"],
    "realme":     ["realme smartphone", "realme mobile", "realme phone"],
    "oneplus":    ["oneplus smartphone", "oneplus mobile", "oneplus phone"],
    "redmi":      ["redmi smartphone", "redmi mobile", "xiaomi phone"],
    "nokia":      ["nokia smartphone", "nokia mobile", "nokia phone"],
    "motorola":   ["motorola smartphone", "motorola mobile", "moto phone"],

    "shoes":      ["shoes", "footwear", "sneaker", "sandal", "boot", "slipper",
                   "sports shoe", "running shoe", "casual shoe", "loafer"],
    "nike":       ["nike shoes", "nike sneaker", "nike footwear", "nike running", "nike sports"],
    "adidas":     ["adidas shoes", "adidas sneaker", "adidas footwear", "adidas sports"],
    "puma":       ["puma shoes", "puma sneaker", "puma footwear", "puma sports"],
    "sneakers":   ["sneakers", "sports shoes", "running shoes"],
    "sandals":    ["sandal", "slipper", "flip flop", "sandals", "women sandal", "men sandal"],
    "heels":      ["heels", "bellies", "wedge"],

    "laptop":     ["laptop", "notebook computer", "intel laptop", "amd laptop", "ryzen laptop",
                   "gaming laptop", "business laptop"],
    "notebook":   ["laptop", "notebook computer"],

    "earphone":   ["earphone", "headphone", "earbud", "bluetooth earphone", "tws"],
    "headphone":  ["earphone", "headphone", "over ear headphone"],
    "earbuds":    ["earbuds", "tws earbuds", "wireless earbuds"],

    "tv":         ["smart tv", "led tv", "4k tv", "oled tv", "qled tv", "television"],
    "television": ["smart tv", "led tv", "television"],

    "watch":      ["smartwatch", "digital watch", "analog watch", "wrist watch"],
    "smartwatch": ["smartwatch", "smart watch", "fitness watch"],

    "shirt":      ["shirt", "t-shirt", "tshirt", "men's top", "casual shirt"],
    "tshirt":     ["t-shirt", "tshirt", "casual tee"],
    "jeans":      ["jeans", "denim jeans", "men's jeans", "women's jeans"],
    "kurta":      ["kurta", "ethnic wear", "kurta set"],
    "dress":      ["dress", "women's dress", "frock", "gown"],

    "camera":     ["dslr camera", "mirrorless camera", "digital camera"],
    "tablet":     ["tablet", "android tablet", "ipad"],
    "bag":        ["backpack", "handbag", "sling bag", "tote bag"],
    "cooler":     ["air cooler", "desert cooler", "room cooler"],
}

NEGATIVE_KEYWORDS = {
    "phone":      ["cable", "cover", "case", "holder", "stand", "charger", "fan", "otg",
                   "hub", "adapter", "screen guard", "protector", "skin", "mount",
                   "earphone", "headphone", "battery", "pouch", "wallet", "tempered glass",
                   "backpack", "bag"],
    "mobile":     ["cable", "cover", "case", "holder", "stand", "charger", "hub",
                   "adapter", "screen guard", "protector", "skin", "mount", "pouch",
                   "tempered glass", "flip cover", "back cover", "backpack", "bag"],
    "samsung":    ["cable", "cover", "case", "holder", "stand", "charger", "hub",
                   "adapter", "screen guard", "protector", "skin", "mount", "pouch",
                   "tempered glass", "flip cover", "back cover", "usb", "backpack"],
    "laptop":     ["bag", "backpack", "sleeve", "stand", "cooling pad", "skin",
                   "screen guard", "protector", "cover", "case", "keyboard cover",
                   "cable", "adapter", "hub", "sticker", "decal", "mouse", "cleaning"],
    "earphone":   ["case", "cover", "adapter", "hook", "tip", "cushion"],
    "shoes":      ["rack", "stand", "cleaner", "polish", "box", "cover", "bag",
                   "insole", "lace", "deodorizer"],
    "sandals":    ["rack", "stand", "cleaner", "polish", "box", "cover", "bag"],
    "tv":         ["mount", "stand", "cover", "remote", "cable", "wall bracket",
                   "screen guard", "protector", "hdmi"],
    "watch":      ["strap", "band", "charger", "cover", "case", "screen guard"],
    "camera":     ["bag", "case", "cover", "strap", "lens cap", "memory card",
                   "tripod", "filter"],
}


def exact_match_bonus(query, name, search_text, category):
    name        = str(name or "").lower()
    search_text = str(search_text or "").lower()
    category    = str(category or "").lower()
    query_lower = query.lower()

    stop = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'with', 'for', 'to', 'of',
            'under', 'below', 'best', 'cheap', 'budget', 'good', 'top', 'me', 'show',
            'find', 'get', 'buy', 'want', 'need'}
    words = [w for w in query_lower.split() if w not in stop and len(w) > 1]
    if not words:
        return 0.0

    bonus = 0.0

    if query_lower in name:
        bonus += 0.25

    hits = sum(1 for w in words if w in name)
    bonus += (hits / len(words)) * 0.20

    for w in words:
        if w in CATEGORY_KEYWORDS:
            for kw in CATEGORY_KEYWORDS[w]:
                if kw in name or kw in category or kw in search_text:
                    bonus += 0.25
                    break

    for w in words:
        if len(w) > 2 and w in name:
            bonus += 0.10

    for w in words:
        if w in NEGATIVE_KEYWORDS:
            for neg in NEGATIVE_KEYWORDS[w]:
                if neg in name:
                    bonus -= 0.80
                    break

    return bonus


def search_products(query, df, embeddings, threshold=0.15, top_k=20):

    max_price = extract_price_limit(query)
    if max_price:
        mask     = df["price_numeric"] <= max_price
        work_df  = df[mask].reset_index(drop=True)
        work_emb = embeddings[df.index[mask]]
        print(f"  Price filter ≤ ₹{max_price:,} → {len(work_df):,} products")
    else:
        work_df  = df
        work_emb = embeddings

    if len(work_df) == 0:
        return []

    q_emb    = model.encode([query], show_progress_bar=False)
    scores   = cosine_similarity(q_emb, work_emb)[0]
    names    = work_df["product_name"].fillna("").tolist()
    texts    = work_df["search_text"].fillna("").tolist()
    cats     = work_df["category"].fillna("").tolist()

    bonuses  = np.array([
        exact_match_bonus(query, names[i], texts[i], cats[i])
        for i in range(len(work_df))
    ])
    combined = scores + bonuses

    top_idx    = np.argsort(combined)[::-1][:top_k * 10]
    results    = []
    seen_names = set()

    filter_accessories = is_main_product_query(query)

    for i in top_idx:
        if combined[i] < threshold:
            continue
        row   = work_df.iloc[i]
        price = row["price_numeric"]
        if pd.isna(price) or price <= 0:
            continue

        pname = str(row.get("product_name", "")).strip()

        if filter_accessories and is_accessory(pname):
            print(f"  [FILTERED] Accessory skipped: {pname[:60]}")
            continue

        if pname in seen_names:
            continue
        seen_names.add(pname)

        url = str(row.get("url", "") or "")
        if url in ("nan", "None"):
            url = ""

        results.append({
            "name":           pname,
            "brand":          str(row.get("brand", "N/A")),
            "category":       str(row.get("category", "N/A")),
            "price":          float(price),
            "original_price": float(row.get("original_price", price) or price),
            "discount_pct":   float(row.get("discount_pct", 0) or 0),
            "rating":         row.get("rating", "N/A"),
            "rating_count":   row.get("rating_count", 0),
            "source":         str(row.get("source", "Unknown")),
            "url":            url,
            "similarity":     float(combined[i]),
        })

        if len(results) >= top_k:
            break

    return results

def search_both(query, df_flipkart, emb_flipkart, df_amazon, emb_amazon, top_k=20):
    fk_results  = search_products(query, df_flipkart, emb_flipkart, threshold=0.15, top_k=top_k)
    amz_results = search_products(query, df_amazon,   emb_amazon,   threshold=0.15, top_k=top_k)

    for r in fk_results:
        r["source"] = "Flipkart"
    for r in amz_results:
        r["source"] = "Amazon"

    all_results = fk_results + amz_results
    if not all_results:
        return []

    seen = {}
    for p in all_results:
        key = p["name"].strip().lower()
        if key not in seen or p["similarity"] > seen[key]["similarity"]:
            seen[key] = p

    unique = list(seen.values())

    sorted_results = sorted(unique, key=lambda x: x["similarity"], reverse=True)

    return sorted_results[:top_k]