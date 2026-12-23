#!/usr/bin/env bash
# Find generic alternatives to a brand
# https://drugsapi.com/reference/examples/find-generics
#
# Usage: export DRUGSAPI_KEY=your_key && ./find-generics/example.sh [brand] [country]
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
BRAND="${1:-Lipitor}"
COUNTRY="${2:-US}"

# 1. Find the brand. A search for "Advil" also returns "Advil PM", so keep the exact name only.
brand=$(api -G "$BASE_URL/products" --data-urlencode "q=$BRAND" --data-urlencode "country=$COUNTRY" -d pageSize=100 |
  jq --arg brand "$BRAND" 'first(.data[] | select(any(.brand_names[]; ascii_downcase == ($brand | ascii_downcase)))) // empty')
[ -n "$brand" ] || { echo "No product named $BRAND in $COUNTRY" >&2; exit 1; }
jq -r "\"\(.brand_names[0]): \($FORMULA)\"" <<<"$brand"

# 2. List the declared generics that share its formula.
drug_uuid=$(jq -r .drug_uuid <<<"$brand")
api -G "$BASE_URL/products" -d "drug_uuid=$drug_uuid" --data-urlencode "country=$COUNTRY" -d is_generic=true -d pageSize=10 |
  jq -r '"\(.meta.total) declared generics. First \(.data | length):", (.data[] | "  \(.brand_names[0] // "no brand name"), \(.mah_name // "holder not published")")'
