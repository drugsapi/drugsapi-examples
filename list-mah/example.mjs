// List all marketing authorization holders for a formula
// https://drugsapi.com/reference/examples/list-mah
//
// Usage: export DRUGSAPI_KEY=your_key && node list-mah/example.mjs [name]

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

// 1. Find the single-ingredient formula with the most authorizations.
const { data: drugs } = await api("/drugs", {
  params: { q: name, is_combination: false, pageSize: 100 },
});
if (drugs.length === 0) {
  console.error(`No formula found for ${name}`);
  process.exit(1);
}
const drug = drugs.reduce((a, b) => (b.authorizations.length > a.authorizations.length ? b : a));
console.log(`${formula(drug)}, ${drug.dosage_forms[0]?.name ?? "no form"}`);

// 2. Page through every product of that formula.
const products = [];
for (let page = 1; ; page++) {
  const response = await api("/products", {
    params: { drug_uuid: drug.drug_uuid, pageSize: 100, page },
  });
  products.push(...response.data);
  if (page * 100 >= response.meta.total) break;
}

// 3. Group by holder. The same holder can appear under different names, so use mah_uuid.
const holders = {};
for (const product of products.filter((p) => p.mah_uuid)) {
  (holders[product.mah_uuid] ??= []).push(product);
}

const groups = Object.values(holders);
const held = groups.flat().length;
console.log(
  `${products.length} products, ${groups.length} holders, ` +
    `${products.length - held} products with no holder. Top 10:`,
);
const nameOf = (group) => group[0].mah_name ?? "";
groups.sort((a, b) => b.length - a.length || (nameOf(a) < nameOf(b) ? -1 : 1));
for (const group of groups.slice(0, 10)) {
  const countries = [...new Set(group.map((p) => p.country_code))].sort().join(", ");
  console.log(`  ${group.length}  ${group[0].mah_name} (${countries})`);
}
