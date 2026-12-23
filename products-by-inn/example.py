"""Find all authorized products for an active ingredient
https://drugsapi.com/reference/examples/products-by-inn

Usage: export DRUGSAPI_KEY=your_key && python products-by-inn/example.py [inn] [country]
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


inn = sys.argv[1] if len(sys.argv) > 1 else "metformin"
country = sys.argv[2] if len(sys.argv) > 2 else "US"

# 1. Resolve the name to its substance. The filter also matches salts, so keep the exact name.
for substance in api("GET", "/substances", params={"inn": inn, "pageSize": 100})["data"]:
    if (substance["inn"] or "").lower() == inn.lower():
        print(
            f"{substance['inn']}: UNII {substance['unii'] or 'none'}, "
            f"CAS {substance['cas_number'] or 'none'}, substance_uuid {substance['substance_uuid']}"
        )

# 2. List the formulas that contain it. `q` also finds products recorded under a salt name.
drugs = api("GET", "/drugs", params={"q": inn, "country": country, "pageSize": 5})
print(f"{drugs['meta']['total']} formulas in {country}. First {len(drugs['data'])}:")
for drug in drugs["data"]:
    form = drug["dosage_forms"][0]["name"] if drug["dosage_forms"] else "no form"
    print(f"  {formula(drug)}, {form}")

# 3. List the authorized products of the first formula.
if drugs["data"]:
    products = api(
        "GET",
        "/products",
        params={"drug_uuid": drugs["data"][0]["drug_uuid"], "country": country, "pageSize": 5},
    )
    print(f"{products['meta']['total']} products share the first formula. First {len(products['data'])}:")
    for product in products["data"]:
        name = product["brand_names"][0] if product["brand_names"] else "no brand name"
        print(f"  {name}, {product['mah_name'] or 'holder not published'}")
