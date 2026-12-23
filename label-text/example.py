"""Get full prescribing information / label text
https://drugsapi.com/reference/examples/label-text

Usage: export DRUGSAPI_KEY=your_key && python label-text/example.py [TYPE:value] [section]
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


code = sys.argv[1] if len(sys.argv) > 1 else "NDC_PRODUCT:58151-155"
section = sys.argv[2] if len(sys.argv) > 2 else "contraindications"

# 1. Look up the product by its regulator code, given as TYPE:value.
id_type, _, value = code.partition(":")
found = api("GET", "/products", params={"identifier_type": id_type, "identifier_value": value})["data"]
if not found:
    sys.exit(f"No product found for {code}")
product = found[0]

# 2. Read its label.
label = api("GET", f"/products/{product['product_uuid']}/label")["data"]
name = product["brand_names"][0] if product["brand_names"] else "no brand name"
print(f"{name} ({label['regulator_code']}, language: {label['language']})")
print(f"Sections: {', '.join(label['available_sections'])}")

# 3. Print one section.
content = label["sections"].get(section)
print(f"\n{content['text'] if content else f'This label has no section named {section}'}")
