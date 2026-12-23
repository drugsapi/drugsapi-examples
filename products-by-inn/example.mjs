// Find all authorized products for an active ingredient
// https://drugsapi.com/reference/examples/products-by-inn
//
// Usage: export DRUGSAPI_KEY=your_key && node products-by-inn/example.mjs [inn] [country]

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

const [inn = "metformin", country = "US"] = process.argv.slice(2);

// 1. Resolve the name to its substance. The filter also matches salts, so keep the exact name.
const { data: substances } = await api("/substances", { params: { inn, pageSize: 100 } });
for (const s of substances.filter((s) => s.inn?.toLowerCase() === inn.toLowerCase())) {
  console.log(
    `${s.inn}: UNII ${s.unii ?? "none"}, CAS ${s.cas_number ?? "none"}, substance_uuid ${s.substance_uuid}`,
  );
}

// 2. List the formulas that contain it. `q` also finds products recorded under a salt name.
const drugs = await api("/drugs", { params: { q: inn, country, pageSize: 5 } });
console.log(`${drugs.meta.total} formulas in ${country}. First ${drugs.data.length}:`);
for (const drug of drugs.data) {
  console.log(`  ${formula(drug)}, ${drug.dosage_forms[0]?.name ?? "no form"}`);
}

// 3. List the authorized products of the first formula.
if (drugs.data.length > 0) {
  const products = await api("/products", {
    params: { drug_uuid: drugs.data[0].drug_uuid, country, pageSize: 5 },
  });
  console.log(`${products.meta.total} products share the first formula. First ${products.data.length}:`);
  for (const product of products.data) {
    console.log(`  ${product.brand_names[0] ?? "no brand name"}, ${product.mah_name ?? "holder not published"}`);
  }
}
