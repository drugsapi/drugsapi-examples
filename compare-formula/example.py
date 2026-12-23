"""Compare the formula between a brand and its generics
https://drugsapi.com/reference/examples/compare-formula

Usage: export DRUGSAPI_KEY=your_key && python compare-formula/example.py [TYPE:value TYPE:value]
"""
import os
import sys

import requests

BASE_URL = os.environ.get("DRUGSAPI_BASE_URL", "https://api.drugsapi.com/v1")
API_KEY = os.environ.get("DRUGSAPI_KEY") or sys.exit("Set DRUGSAPI_KEY to your API key")


def api(method, path, **kwargs):
    """Call the API and return the parsed body. On an API error, print it and stop."""
    response = requests.request(
        method,
        BASE_URL + path,
        headers={"Authorization": f"Bearer {API_KEY}"},
        timeout=30,
        **kwargs,
    )
    if not response.ok:
        sys.exit(f"HTTP {response.status_code}: {response.text}")
    return response.json()


def formula(record):
    # `inn` is null when the source names a salt, so fall back to `preferred_name`.
    return " + ".join(
        f"{i['inn'] or i['preferred_name']} {i['strength_raw'] or ''}".strip()
        for i in record["ingredients"]
    )


def find_product(code):
    """Look up a product by its regulator code, given as TYPE:value."""
    id_type, _, value = code.partition(":")
    found = api("GET", "/products", params={"identifier_type": id_type, "identifier_value": value})
    return found["data"][0] if found["data"] else sys.exit(f"No product found for {code}")


# 1. Look up both products.
codes = sys.argv[1:3] if len(sys.argv) > 2 else ["NDC_PRODUCT:58151-155", "NDC_PRODUCT:16729-044"]
a, b = (find_product(code) for code in codes)

for product in (a, b):
    name = product["brand_names"][0] if product["brand_names"] else "no brand name"
    form = product["dosage_forms"][0]["name"] if product["dosage_forms"] else "no form"
    route = product["routes"][0]["name"] if product["routes"] else "no route"
    print(f"{name} (generic: {str(product['is_generic']).lower()}): {formula(product)}, {form}, {route}")

# 2. The same drug_uuid means the same formula.
print("Same formula" if a["drug_uuid"] == b["drug_uuid"] else "Different formulas")
