from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import math
from data_loader import load_flipkart_data, load_amazon_data
from model import get_or_create_embeddings, search_both

app = Flask(__name__)
CORS(app)
print("=" * 60)
print(" Loading Flipkart data...")
df_flipkart = load_flipkart_data("merged_flipkart_data.csv")

print(" Loading Amazon data...")
df_amazon = load_amazon_data("amazon_dataset (1).csv")

print(f"\n Total: {len(df_flipkart):,} Flipkart + {len(df_amazon):,} Amazon = "
      f"{len(df_flipkart) + len(df_amazon):,} products")
print("\n Loading Flipkart embeddings...")
emb_flipkart = get_or_create_embeddings(
    texts=df_flipkart["search_text"].astype(str).tolist(),
    path="flipkart_embeddings.pkl"
)

print(" Loading Amazon embeddings...")
emb_amazon = get_or_create_embeddings(
    texts=df_amazon["search_text"].astype(str).tolist(),
    path="amazon_embeddings.pkl"
)

print("\n Both platforms ready!")
print("=" * 60)
def safe_int(value, default=0):
    """Safely convert a value to int, returning default for None/NaN/invalid."""
    try:
        if value is None:
            return default
        if isinstance(value, float) and math.isnan(value):
            return default
        return int(value)
    except (ValueError, TypeError):
        return default


def safe_rating(value):
    """Return None if rating is missing/invalid, else return the value."""
    if value is None:
        return None
    if isinstance(value, float) and math.isnan(value):
        return None
    if str(value) in ("nan", "N/A", "None", "0.0", "0"):
        return None
    return value


def format_product(r):
    """Format a single product result dict."""
    return {
        "name":           r["name"],
        "brand":          r["brand"],
        "category":       r["category"],
        "price":          f"₹{r['price']:,.0f}",
        "price_numeric":  r["price"],
        "original_price": f"₹{r['original_price']:,.0f}",
        "discount":       f"{r['discount_pct']:.0f}% off" if r["discount_pct"] > 0 else None,
        "rating":         safe_rating(r["rating"]),
        "rating_count":   safe_int(r["rating_count"]),
        "source":         r["source"],
        "url":            r["url"],
        "similarity":     round(r["similarity"], 4),
    }


@app.route("/chat", methods=["POST"])
def chat():
    try:
        user_query = request.json.get("query", "").strip()
        if not user_query:
            return jsonify({"error": "Query cannot be empty"}), 400

        print(f"\n Searching: '{user_query}'")
        results = search_both(
            user_query,
            df_flipkart, emb_flipkart,
            df_amazon,   emb_amazon,
            top_k=20
        )

        print(f" Raw results: {len(results)}")

        if not results:
            return jsonify({
                "message":    f"No products found for '{user_query}'",
                "suggestion": "Try: phone, laptop, earphone, watch, shoes, shirt, tv"
            })
        top5      = results[:5]
        formatted = [format_product(r) for r in top5]
        cheapest_product = min(results, key=lambda x: x["price"])
        fk_prices  = [r["price"] for r in results if r["source"] == "Flipkart"]
        amz_prices = [r["price"] for r in results if r["source"] == "Amazon"]

        price_comparison = {}
        if fk_prices:
            price_comparison["flipkart_cheapest"] = f"₹{min(fk_prices):,.0f}"
        if amz_prices:
            price_comparison["amazon_cheapest"] = f"₹{min(amz_prices):,.0f}"
        if fk_prices and amz_prices:
            fk_min  = min(fk_prices)
            amz_min = min(amz_prices)
            if fk_min < amz_min:
                price_comparison["cheaper_on"] = "Flipkart"
                price_comparison["you_save"]   = f"₹{amz_min - fk_min:,.0f}"
            elif amz_min < fk_min:
                price_comparison["cheaper_on"] = "Amazon"
                price_comparison["you_save"]   = f"₹{fk_min - amz_min:,.0f}"
            else:
                price_comparison["cheaper_on"] = "Same price on both"

        print(f" Returning {len(formatted)} formatted results")
        for i, r in enumerate(formatted, 1):
            print(f"   {i}. {r['name'][:50]} — {r['price']} [{r['source']}]")

        return jsonify({
            "query":         user_query,
            "total_results": len(results),


            "cheapest": {
                "name":         cheapest_product["name"],
                "brand":        cheapest_product["brand"],
                "price":        f"₹{cheapest_product['price']:,.0f}",
                "rating":       safe_rating(cheapest_product["rating"]),
                "source":       cheapest_product["source"],
                "url":          cheapest_product["url"],
            },

            "price_comparison": price_comparison,
            "all_results": formatted,
        })

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message":           "Price Comparison API — Amazon + Flipkart",
        "flipkart_products": len(df_flipkart),
        "amazon_products":   len(df_amazon),
        "total_products":    len(df_flipkart) + len(df_amazon),
        "usage":             "POST /chat  body: {'query': 'samsung phone'}",
    })


@app.route("/stats", methods=["GET"])
def stats():
    return jsonify({
        "total":    len(df_flipkart) + len(df_amazon),
        "flipkart": len(df_flipkart),
        "amazon":   len(df_amazon),
        "flipkart_price_range": {
            "min": f"₹{df_flipkart['price_numeric'].min():.0f}",
            "max": f"₹{df_flipkart['price_numeric'].max():.0f}",
        },
        "amazon_price_range": {
            "min": f"₹{df_amazon['price_numeric'].min():.0f}",
            "max": f"₹{df_amazon['price_numeric'].max():.0f}",
        },
    })


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status":          "healthy",
        "flipkart_loaded": len(df_flipkart) > 0,
        "amazon_loaded":   len(df_amazon) > 0,
        "total_products":  len(df_flipkart) + len(df_amazon),
    })


if __name__ == "__main__":
    print("\n" + "=" * 60)
    print("  Price Comparison API  —  Amazon + Flipkart")
    print("  http://localhost:5000")
    print("=" * 60 + "\n")
    app.run(port=5000, debug=True, use_reloader=False)