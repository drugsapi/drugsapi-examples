"""Look up a product by barcode
https://drugsapi.com/reference/examples/scan-barcode

Usage: export DRUGSAPI_KEY=your_key && python scan-barcode/example.py [code]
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


code = sys.argv[1] if len(sys.argv) > 1 else "0049-3450-19"

# 1. Resolve the code. Send it exactly as scanned.
result = api("GET", f"/barcode/{code}")["data"]
query, matches = result["query"], result["matches"]
print(f"{len(matches)} match(es) for {query['raw']} ({query['detected_format'] or 'unknown format'})")
for match in matches:
    name = match["brand_names"][0] if match["brand_names"] else "no brand name"
    print(f"  {name}, {match['country_code']}, {match['id_type']}: {match['description']}")

# 2. Read the full product record of the first match.
if matches:
    product = api("GET", f"/products/{matches[0]['product_uuid']}")["data"]
    name = product["brand_names"][0] if product["brand_names"] else "no brand name"
    print(
        f"\n{name}, {product['mah_name'] or 'holder not published'}, "
        f"status {product['current_status']}, {len(product['packages'])} package(s)"
    )
