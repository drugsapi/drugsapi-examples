#!/usr/bin/env bash
# Compare the formula between a brand and its generics
# https://drugsapi.com/reference/examples/compare-formula
#
# Usage: export DRUGSAPI_KEY=your_key && ./compare-formula/example.sh [TYPE:value TYPE:value]
set -euo pipefail

: "${DRUGSAPI_KEY:?Set DRUGSAPI_KEY to your API key}"
BASE_URL="${DRUGSAPI_BASE_URL:-https://api.drugsapi.com/v1}"

# curl with your key. On an API error, print the error body and stop.
api() {
  local body
  if ! body=$(curl -sS --fail-with-body -H "Authorization: Bearer $DRUGSAPI_KEY" "$@"); then
    printf '%s\n' "$body" >&2
    return 1
  fi
  printf '%s\n' "$body"
}

# Ingredients as text. `inn` is null when the source names a salt, so fall back to `preferred_name`.
FORMULA='[.ingredients[] | "\(.inn // .preferred_name) \(.strength_raw // "")" | rtrimstr(" ")] | join(" + ")'
# Look up a product by its regulator code, given as TYPE:value.
find_product() {
  local product
  product=$(api -G "$BASE_URL/products" --data-urlencode "identifier_type=${1%%:*}" --data-urlencode "identifier_value=${1#*:}" | jq '.data[0] // empty')
  [ -n "$product" ] || { echo "No product found for $1" >&2; return 1; }
  printf '%s\n' "$product"
}

# 1. Look up both products.
a=$(find_product "${1:-NDC_PRODUCT:58151-155}")
b=$(find_product "${2:-NDC_PRODUCT:16729-044}")

for product in "$a" "$b"; do
  jq -r "\"\(.brand_names[0] // \"no brand name\") (generic: \(.is_generic)): \($FORMULA), \(.dosage_forms[0].name // \"no form\"), \(.routes[0].name // \"no route\")\"" <<<"$product"
done

# 2. The same drug_uuid means the same formula.
if [ "$(jq -r .drug_uuid <<<"$a")" = "$(jq -r .drug_uuid <<<"$b")" ]; then
  echo "Same formula"
else
  echo "Different formulas"
fi
