#!/usr/bin/env bash
# Check drug-drug interactions
# https://drugsapi.com/reference/examples/drug-interactions
#
# Usage: export DRUGSAPI_KEY=your_key && ./drug-interactions/example.sh [TYPE:value TYPE:value ...]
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

[ $# -gt 0 ] || set -- NDC_PRODUCT:0003-0893 DIN:00010405

# 1. Check every pair in one call. Results come ordered, most severe first.
body=$(printf '%s\n' "$@" | jq -R 'capture("^(?<type>[^:]+):(?<value>.+)$")' | jq -s '{drugs: .}')
result=$(api -X POST "$BASE_URL/interactions/check" -H "Content-Type: application/json" -d "$body")
jq -r '.data
  | (.interactions[] | "\(.severity // "unrated"): \(.substance_a.name) + \(.substance_b.name) (action: \(.action_code // "not specified"))"),
    (.unresolved[] | "NOT CHECKED: \(.value) (\(.reason))"),
    "\(.no_assertion_found_for | length) pairs with no recorded interaction. This does not mean they are safe."' <<<"$result"

# 2. Read the evidence behind the most severe interaction.
id=$(jq -r '.data.interactions[0].id // empty' <<<"$result")
[ -n "$id" ] || exit 0
echo
api "$BASE_URL/interactions/$id" |
  jq -r '.data.evidence[] | "\(.source_type) (\(.source_jurisdiction)): \(.verbatim // "text not redistributable under the source licence")"'
