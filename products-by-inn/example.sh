#!/usr/bin/env bash
# Find all authorized products for an active ingredient
# https://drugsapi.com/reference/examples/products-by-inn
#
# Usage: export DRUGSAPI_KEY=your_key && ./products-by-inn/example.sh [inn] [country]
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
INN="${1:-metformin}"
COUNTRY="${2:-US}"

# 1. Resolve the name to its substance. The filter also matches salts, so keep the exact name.
api -G "$BASE_URL/substances" --data-urlencode "inn=$INN" -d pageSize=100 |
  jq -r --arg inn "$INN" '.data[] | select((.inn // "" | ascii_downcase) == ($inn | ascii_downcase))
    | "\(.inn): UNII \(.unii // "none"), CAS \(.cas_number // "none"), substance_uuid \(.substance_uuid)"'

# 2. List the formulas that contain it. `q` also finds products recorded under a salt name.
drugs=$(api -G "$BASE_URL/drugs" --data-urlencode "q=$INN" --data-urlencode "country=$COUNTRY" -d pageSize=5)
jq -r --arg country "$COUNTRY" '"\(.meta.total) formulas in \($country). First \(.data | length):"' <<<"$drugs"
jq -r ".data[] | \"  \($FORMULA), \(.dosage_forms[0].name // \"no form\")\"" <<<"$drugs"

# 3. List the authorized products of the first formula.
drug_uuid=$(jq -r '.data[0].drug_uuid // empty' <<<"$drugs")
[ -n "$drug_uuid" ] || exit 0
api -G "$BASE_URL/products" -d "drug_uuid=$drug_uuid" --data-urlencode "country=$COUNTRY" -d pageSize=5 |
  jq -r '"\(.meta.total) products share the first formula. First \(.data | length):", (.data[] | "  \(.brand_names[0] // "no brand name"), \(.mah_name // "holder not published")")'
