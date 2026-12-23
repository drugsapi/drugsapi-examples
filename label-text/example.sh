#!/usr/bin/env bash
# Get full prescribing information / label text
# https://drugsapi.com/reference/examples/label-text
#
# Usage: export DRUGSAPI_KEY=your_key && ./label-text/example.sh [TYPE:value] [section]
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

CODE="${1:-NDC_PRODUCT:58151-155}"
SECTION="${2:-contraindications}"

# 1. Look up the product by its regulator code, given as TYPE:value.
product=$(api -G "$BASE_URL/products" --data-urlencode "identifier_type=${CODE%%:*}" --data-urlencode "identifier_value=${CODE#*:}" |
  jq '.data[0] // empty')
[ -n "$product" ] || { echo "No product found for $CODE" >&2; exit 1; }

# 2. Read its label.
label=$(api "$BASE_URL/products/$(jq -r .product_uuid <<<"$product")/label")
jq -r --arg name "$(jq -r '.brand_names[0] // "no brand name"' <<<"$product")" \
  '.data | "\($name) (\(.regulator_code), language: \(.language))", "Sections: \(.available_sections | join(", "))"' <<<"$label"

# 3. Print one section.
echo
jq -r --arg section "$SECTION" '.data.sections[$section].text // "This label has no section named \($section)"' <<<"$label"
