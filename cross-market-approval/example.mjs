// Check if a drug is approved across multiple markets
// https://drugsapi.com/reference/examples/cross-market-approval
//
// Usage: export DRUGSAPI_KEY=your_key && node cross-market-approval/example.mjs [name]

const BASE_URL = process.env.DRUGSAPI_BASE_URL ?? "https://api.drugsapi.com/v1";
const API_KEY = process.env.DRUGSAPI_KEY;
if (!API_KEY) {
  console.error("Set DRUGSAPI_KEY to your API key");
  process.exit(1);
}

// Call the API and return the parsed body. On an API error, print it and stop.
async function api(path, { params = {}, body } = {}) {
  const query = new URLSearchParams(params).toString();
  const response = await fetch(BASE_URL + path + (query ? `?${query}` : ""), {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body && JSON.stringify(body),
  });
  if (!response.ok) {
    console.error(`HTTP ${response.status}: ${await response.text()}`);
    process.exit(1);
  }
  return response.json();
}

// `inn` is null when the source names a salt, so fall back to `preferred_name`.
const formula = (record) =>
  record.ingredients
    .map((i) => `${i.inn ?? i.preferred_name} ${i.strength_raw ?? ""}`.trim())
    .join(" + ");

const name = process.argv[2] ?? "ibuprofen";
const countMarkets = (drug) => new Set(drug.authorizations.map((a) => a.country_code)).size;

// 1. Find the single-ingredient formula present in the most markets.
const { data: drugs } = await api("/drugs", {
  params: { q: name, is_combination: false, pageSize: 100 },
});
if (drugs.length === 0) {
  console.error(`No formula found for ${name}`);
  process.exit(1);
}
const best = drugs.reduce((a, b) => (countMarkets(b) > countMarkets(a) ? b : a));

// 2. Read its authorizations, grouped by market.
const { data: drug } = await api(`/drugs/${best.drug_uuid}`);
const markets = {};
for (const auth of drug.authorizations) {
  (markets[`${auth.country_code} (${auth.regulator_code})`] ??= []).push(auth);
}

console.log(`${formula(drug)}, ${drug.dosage_forms[0]?.name ?? "no form"}`);
for (const [market, auths] of Object.entries(markets).sort(([a], [b]) => (a < b ? -1 : 1))) {
  const statuses = [...new Set(auths.map((a) => a.current_status ?? "not published"))].sort();
  console.log(`  ${market}: ${auths.length} authorizations, status: ${statuses.join(", ")}`);
}
