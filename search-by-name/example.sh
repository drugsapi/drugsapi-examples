#!/usr/bin/env bash
# Search drugs by name
# https://drugsapi.com/reference/examples/search-by-name
#
# Usage: export DRUGSAPI_KEY=your_key && ./search-by-name/example.sh [name]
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

# 1. Search by brand or ingredient name.
drugs=$(api -G "$BASE_URL/drugs" --data-urlencode "q=$NAME" -d pageSize=5)
jq -r '"\(.meta.total) formulas match. First \(.data | length):"' <<<"$drugs"
jq -r ".data[] | \"  \(.drug_uuid)  \($FORMULA), \(.dosage_forms[0].name // \"no form\")\"" <<<"$drugs"

# 2. Read the full detail of the first formula.
drug_uuid=$(jq -r '.data[0].drug_uuid // empty' <<<"$drugs")
[ -n "$drug_uuid" ] || exit 0
echo
api "$BASE_URL/drugs/$drug_uuid" |
  jq -r ".data | \"\($FORMULA): \(.authorizations | length) authorization(s) in \([.authorizations[].country_code] | unique | join(\", \"))\""
