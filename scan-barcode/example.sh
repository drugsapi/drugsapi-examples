#!/usr/bin/env bash
# Look up a product by barcode
# https://drugsapi.com/reference/examples/scan-barcode
#
# Usage: export DRUGSAPI_KEY=your_key && ./scan-barcode/example.sh [code]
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

CODE="${1:-0049-3450-19}"

# 1. Resolve the code. Send it exactly as scanned.
result=$(api "$BASE_URL/barcode/$CODE")
jq -r '.data | "\(.matches | length) match(es) for \(.query.raw) (\(.query.detected_format // "unknown format"))",
  (.matches[] | "  \(.brand_names[0] // "no brand name"), \(.country_code), \(.id_type): \(.description)")' <<<"$result"

# 2. Read the full product record of the first match.
product_uuid=$(jq -r '.data.matches[0].product_uuid // empty' <<<"$result")
[ -n "$product_uuid" ] || exit 0
echo
api "$BASE_URL/products/$product_uuid" |
  jq -r '.data | "\(.brand_names[0] // "no brand name"), \(.mah_name // "holder not published"), status \(.current_status), \(.packages | length) package(s)"'
