"""List all marketing authorization holders for a formula
https://drugsapi.com/reference/examples/list-mah

Usage: export DRUGSAPI_KEY=your_key && python list-mah/example.py [name]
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


name = sys.argv[1] if len(sys.argv) > 1 else "ibuprofen"

# 1. Find the single-ingredient formula with the most authorizations.
drugs = api("GET", "/drugs", params={"q": name, "is_combination": "false", "pageSize": 100})["data"]
if not drugs:
    sys.exit(f"No formula found for {name}")
drug = max(drugs, key=lambda d: len(d["authorizations"]))
print(f"{formula(drug)}, {drug['dosage_forms'][0]['name'] if drug['dosage_forms'] else 'no form'}")

# 2. Page through every product of that formula.
products, page = [], 1
while True:
    response = api(
        "GET", "/products", params={"drug_uuid": drug["drug_uuid"], "pageSize": 100, "page": page}
    )
    products += response["data"]
    if page * 100 >= response["meta"]["total"]:
        break
    page += 1

# 3. Group by holder. The same holder can appear under different names, so use mah_uuid.
holders = {}
for product in products:
    if product["mah_uuid"]:
        holders.setdefault(product["mah_uuid"], []).append(product)

held = sum(len(group) for group in holders.values())
print(
    f"{len(products)} products, {len(holders)} holders, "
    f"{len(products) - held} products with no holder. Top 10:"
)
for group in sorted(holders.values(), key=lambda g: (-len(g), g[0]["mah_name"] or ""))[:10]:
    countries = ", ".join(sorted({p["country_code"] for p in group}))
    print(f"  {len(group)}  {group[0]['mah_name']} ({countries})")
