"""
Tests for the Flask Price Comparison (app.py)
Run with: pytest test_app.py -v
"""
import pytest
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from app import safe_int, safe_rating, format_product
from model import extract_price_limit, is_accessory, is_main_product_query

class TestSafeInt:
    def test_normal_integer(self):
        assert safe_int(5) == 5

    def test_float_value(self):
        assert safe_int(3.9) == 3

    def test_none_returns_default(self):
        assert safe_int(None) == 0

    def test_nan_returns_default(self):
        import math
        assert safe_int(float("nan")) == 0

    def test_string_number(self):
        assert safe_int("42") == 42

    def test_invalid_string_returns_default(self):
        assert safe_int("abc") == 0

    def test_custom_default(self):
        assert safe_int(None, default=99) == 99


class TestSafeRating:
    def test_valid_rating(self):
        assert safe_rating(4.5) == 4.5

    def test_none_returns_none(self):
        assert safe_rating(None) is None

    def test_nan_returns_none(self):
        import math
        assert safe_rating(float("nan")) is None

    def test_string_nan_returns_none(self):
        assert safe_rating("nan") is None

    def test_zero_float_returns_none(self):
        assert safe_rating("0.0") is None

    def test_valid_string_rating(self):
        assert safe_rating("4.2") == "4.2"


class TestExtractPriceLimit:
    def test_under_keyword(self):
        assert extract_price_limit("phone under 20000") == 20000

    def test_below_keyword(self):
        assert extract_price_limit("laptop below 50000") == 50000

    def test_upto_keyword(self):
        assert extract_price_limit("shoes upto 3000") == 3000

    def test_max_keyword(self):
        assert extract_price_limit("tv max 30000") == 30000

    def test_no_price_returns_none(self):
        assert extract_price_limit("best samsung phone") is None

    def test_rupee_symbol(self):
        assert extract_price_limit("watch under ₹5000") == 5000

    def test_rs_prefix(self):
        assert extract_price_limit("earphones under rs 2000") == 2000

    def test_comma_in_price(self):
        assert extract_price_limit("laptop under 1,00,000") == 100000


class TestIsAccessory:
    def test_phone_cover_is_accessory(self):
        assert is_accessory("Samsung Back Cover for Galaxy S21") is True

    def test_screen_guard_is_accessory(self):
        assert is_accessory("Tempered Glass Screen Guard") is True

    def test_actual_phone_not_accessory(self):
        assert is_accessory("Samsung Galaxy S21 5G Smartphone") is False

    def test_laptop_bag_is_accessory(self):
        assert is_accessory("Dell Laptop Bag 15.6 inch") is True

    def test_actual_laptop_not_accessory(self):
        assert is_accessory("HP Pavilion Gaming Laptop") is False

    def test_charger_is_accessory(self):
        assert is_accessory("Fast Charger 65W USB-C") is True


class TestIsMainProductQuery:
    def test_phone_query(self):
        assert is_main_product_query("best phone under 15000") is True

    def test_laptop_query(self):
        assert is_main_product_query("gaming laptop") is True

    def test_shoes_query(self):
        assert is_main_product_query("nike shoes for men") is True

    def test_accessory_query_not_main(self):
        assert is_main_product_query("usb cable") is False

    def test_samsung_query(self):
        assert is_main_product_query("samsung 5g") is True

    def test_tv_query(self):
        assert is_main_product_query("best 4k tv") is True


class TestFormatProduct:
    def _sample_product(self):
        return {
            "name": "Samsung Galaxy M34",
            "brand": "Samsung",
            "category": "Smartphones",
            "price": 18999.0,
            "original_price": 22999.0,
            "discount_pct": 17.0,
            "rating": 4.3,
            "rating_count": 1250,
            "source": "Flipkart",
            "url": "https://flipkart.com/samsung-galaxy-m34",
            "similarity": 0.8765,
        }

    def test_price_formatted_with_rupee(self):
        result = format_product(self._sample_product())
        assert result["price"].startswith("₹")

    def test_price_numeric_preserved(self):
        result = format_product(self._sample_product())
        assert result["price_numeric"] == 18999.0

    def test_discount_shown(self):
        result = format_product(self._sample_product())
        assert "17%" in result["discount"]
        assert "off" in result["discount"]

    def test_no_discount_shows_none(self):
        p = self._sample_product()
        p["discount_pct"] = 0
        result = format_product(p)
        assert result["discount"] is None

    def test_similarity_rounded(self):
        result = format_product(self._sample_product())
        assert result["similarity"] == 0.8765

    def test_source_preserved(self):
        result = format_product(self._sample_product())
        assert result["source"] == "Flipkart"
