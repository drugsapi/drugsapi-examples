"""Search drugs by name
https://drugsapi.com/reference/examples/search-by-name

Usage: export DRUGSAPI_KEY=your_key && python search-by-name/example.py [name]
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

# 1. Search by brand or ingredient name.
drugs = api("GET", "/drugs", params={"q": name, "pageSize": 5})
print(f"{drugs['meta']['total']} formulas match. First {len(drugs['data'])}:")
for drug in drugs["data"]:
    form = drug["dosage_forms"][0]["name"] if drug["dosage_forms"] else "no form"
    print(f"  {drug['drug_uuid']}  {formula(drug)}, {form}")

# 2. Read the full detail of the first formula.
if drugs["data"]:
    drug = api("GET", f"/drugs/{drugs['data'][0]['drug_uuid']}")["data"]
    countries = sorted({a["country_code"] for a in drug["authorizations"]})
    print(f"\n{formula(drug)}: {len(drug['authorizations'])} authorization(s) in {', '.join(countries)}")
