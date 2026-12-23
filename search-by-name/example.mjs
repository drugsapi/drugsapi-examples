// Search drugs by name
// https://drugsapi.com/reference/examples/search-by-name
//
// Usage: export DRUGSAPI_KEY=your_key && node search-by-name/example.mjs [name]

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

// 1. Search by brand or ingredient name.
const drugs = await api("/drugs", { params: { q: name, pageSize: 5 } });
console.log(`${drugs.meta.total} formulas match. First ${drugs.data.length}:`);
for (const drug of drugs.data) {
  console.log(`  ${drug.drug_uuid}  ${formula(drug)}, ${drug.dosage_forms[0]?.name ?? "no form"}`);
}

// 2. Read the full detail of the first formula.
if (drugs.data.length > 0) {
  const { data: drug } = await api(`/drugs/${drugs.data[0].drug_uuid}`);
  const countries = [...new Set(drug.authorizations.map((a) => a.country_code))].sort();
  console.log(`\n${formula(drug)}: ${drug.authorizations.length} authorization(s) in ${countries.join(", ")}`);
}
