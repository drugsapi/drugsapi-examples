// Find generic alternatives to a brand
// https://drugsapi.com/reference/examples/find-generics
//
// Usage: export DRUGSAPI_KEY=your_key && node find-generics/example.mjs [brand] [country]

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

const [brand = "Lipitor", country = "US"] = process.argv.slice(2);

// 1. Find the brand. A search for "Advil" also returns "Advil PM", so keep the exact name only.
const { data: found } = await api("/products", { params: { q: brand, country, pageSize: 100 } });
const product = found.find((p) =>
  p.brand_names.some((name) => name.toLowerCase() === brand.toLowerCase()),
);
if (!product) {
  console.error(`No product named ${brand} in ${country}`);
  process.exit(1);
}
console.log(`${product.brand_names[0]}: ${formula(product)}`);

// 2. List the declared generics that share its formula.
const generics = await api("/products", {
  params: { drug_uuid: product.drug_uuid, country, is_generic: true, pageSize: 10 },
});
console.log(`${generics.meta.total} declared generics. First ${generics.data.length}:`);
for (const item of generics.data) {
  console.log(`  ${item.brand_names[0] ?? "no brand name"}, ${item.mah_name ?? "holder not published"}`);
}
