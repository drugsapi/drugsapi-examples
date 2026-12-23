#!/usr/bin/env bash
# List all marketing authorization holders for a formula
# https://drugsapi.com/reference/examples/list-mah
#
# Usage: export DRUGSAPI_KEY=your_key && ./list-mah/example.sh [name]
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

# 1. Find the single-ingredient formula with the most authorizations.
drug=$(api -G "$BASE_URL/drugs" --data-urlencode "q=$NAME" -d is_combination=false -d pageSize=100 |
  jq '.data | max_by(.authorizations | length) // empty')
[ -n "$drug" ] || { echo "No formula found for $NAME" >&2; exit 1; }
jq -r "\"\($FORMULA), \(.dosage_forms[0].name // \"no form\")\"" <<<"$drug"
drug_uuid=$(jq -r .drug_uuid <<<"$drug")

# 2. Page through every product of that formula.
products=""
page=1
while :; do
  response=$(api -G "$BASE_URL/products" -d "drug_uuid=$drug_uuid" -d pageSize=100 -d "page=$page")
  products+=$(jq -c '.data[]' <<<"$response")$'\n'
  [ "$(jq '.meta.page * .meta.pageSize < .meta.total' <<<"$response")" = true ] || break
  page=$((page + 1))
done

# 3. Group by holder. The same holder can appear under different names, so use mah_uuid.
jq -rs 'map(select(.mah_uuid)) as $held
  | ($held | group_by(.mah_uuid) | map({name: .[0].mah_name, n: length, countries: ([.[].country_code] | unique | join(", "))}) | sort_by(-.n, .name)) as $holders
  | "\(length) products, \($holders | length) holders, \(length - ($held | length)) products with no holder. Top 10:",
    ($holders[:10][] | "  \(.n)  \(.name) (\(.countries))")' <<<"$products"
