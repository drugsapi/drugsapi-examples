#!/usr/bin/env bash
# Check if a drug is approved across multiple markets
# https://drugsapi.com/reference/examples/cross-market-approval
#
# Usage: export DRUGSAPI_KEY=your_key && ./cross-market-approval/example.sh [name]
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
NAME="${1:-ibuprofen}"

# 1. Find the single-ingredient formula present in the most markets.
drug_uuid=$(api -G "$BASE_URL/drugs" --data-urlencode "q=$NAME" -d is_combination=false -d pageSize=100 |
  jq -r '.data | max_by([.authorizations[].country_code] | unique | length) | .drug_uuid // empty')
[ -n "$drug_uuid" ] || { echo "No formula found for $NAME" >&2; exit 1; }

# 2. Read its authorizations, grouped by market.
api "$BASE_URL/drugs/$drug_uuid" |
  jq -r ".data | \"\($FORMULA), \(.dosage_forms[0].name // \"no form\")\",
    (.authorizations | group_by([.country_code, .regulator_code])[] |
      \"  \(.[0].country_code) (\(.[0].regulator_code)): \(length) authorizations, status: \([.[].current_status // \"not published\"] | unique | join(\", \"))\")"
