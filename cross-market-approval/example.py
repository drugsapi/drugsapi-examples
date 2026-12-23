"""Check if a drug is approved across multiple markets
https://drugsapi.com/reference/examples/cross-market-approval

Usage: export DRUGSAPI_KEY=your_key && python cross-market-approval/example.py [name]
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

# 1. Find the single-ingredient formula present in the most markets.
drugs = api("GET", "/drugs", params={"q": name, "is_combination": "false", "pageSize": 100})["data"]
if not drugs:
    sys.exit(f"No formula found for {name}")
best = max(drugs, key=lambda d: len({a["country_code"] for a in d["authorizations"]}))

# 2. Read its authorizations, grouped by market.
drug = api("GET", f"/drugs/{best['drug_uuid']}")["data"]
markets = {}
for auth in drug["authorizations"]:
    markets.setdefault((auth["country_code"], auth["regulator_code"]), []).append(auth)

print(f"{formula(drug)}, {drug['dosage_forms'][0]['name'] if drug['dosage_forms'] else 'no form'}")
for (country, regulator), auths in sorted(markets.items()):
    statuses = sorted({a["current_status"] or "not published" for a in auths})
    print(f"  {country} ({regulator}): {len(auths)} authorizations, status: {', '.join(statuses)}")
