"""Find generic alternatives to a brand
https://drugsapi.com/reference/examples/find-generics

Usage: export DRUGSAPI_KEY=your_key && python find-generics/example.py [brand] [country]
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


brand = sys.argv[1] if len(sys.argv) > 1 else "Lipitor"
country = sys.argv[2] if len(sys.argv) > 2 else "US"

# 1. Find the brand. A search for "Advil" also returns "Advil PM", so keep the exact name only.
found = api("GET", "/products", params={"q": brand, "country": country, "pageSize": 100})["data"]
product = next(
    (p for p in found if brand.lower() in [name.lower() for name in p["brand_names"]]), None
)
if product is None:
    sys.exit(f"No product named {brand} in {country}")
print(f"{product['brand_names'][0]}: {formula(product)}")

# 2. List the declared generics that share its formula.
generics = api(
    "GET",
    "/products",
    params={
        "drug_uuid": product["drug_uuid"],
        "country": country,
        "is_generic": "true",
        "pageSize": 10,
    },
)
print(f"{generics['meta']['total']} declared generics. First {len(generics['data'])}:")
for item in generics["data"]:
    name = item["brand_names"][0] if item["brand_names"] else "no brand name"
    print(f"  {name}, {item['mah_name'] or 'holder not published'}")
