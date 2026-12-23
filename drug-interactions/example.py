"""Check drug-drug interactions
https://drugsapi.com/reference/examples/drug-interactions

Usage: export DRUGSAPI_KEY=your_key && python drug-interactions/example.py [TYPE:value TYPE:value ...]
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


args = sys.argv[1:] or ["NDC_PRODUCT:0003-0893", "DIN:00010405"]
drugs = [dict(zip(("type", "value"), arg.split(":", 1))) for arg in args]

# 1. Check every pair in one call. Results come ordered, most severe first.
result = api("POST", "/interactions/check", json={"drugs": drugs})["data"]
for item in result["interactions"]:
    pair = f"{item['substance_a']['name']} + {item['substance_b']['name']}"
    print(f"{item['severity'] or 'unrated'}: {pair} (action: {item['action_code'] or 'not specified'})")
for item in result["unresolved"]:
    print(f"NOT CHECKED: {item['value']} ({item['reason']})")
print(
    f"{len(result['no_assertion_found_for'])} pairs with no recorded interaction. "
    "This does not mean they are safe."
)

# 2. Read the evidence behind the most severe interaction.
if result["interactions"]:
    detail = api("GET", f"/interactions/{result['interactions'][0]['id']}")["data"]
    print()
    for source in detail["evidence"]:
        text = source["verbatim"] or "text not redistributable under the source licence"
        print(f"{source['source_type']} ({source['source_jurisdiction']}): {text}")
