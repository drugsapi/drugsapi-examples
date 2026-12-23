// Compare the formula between a brand and its generics
// https://drugsapi.com/reference/examples/compare-formula
//
// Usage: export DRUGSAPI_KEY=your_key && node compare-formula/example.mjs [TYPE:value TYPE:value]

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

// Look up a product by its regulator code, given as TYPE:value.
async function findProduct(code) {
  const separator = code.indexOf(":");
  const { data } = await api("/products", {
    params: {
      identifier_type: code.slice(0, separator),
      identifier_value: code.slice(separator + 1),
    },
  });
  if (data.length === 0) {
    console.error(`No product found for ${code}`);
    process.exit(1);
  }
  return data[0];
}

// 1. Look up both products.
const [codeA = "NDC_PRODUCT:58151-155", codeB = "NDC_PRODUCT:16729-044"] = process.argv.slice(2);
const a = await findProduct(codeA);
const b = await findProduct(codeB);

for (const product of [a, b]) {
  console.log(
    `${product.brand_names[0] ?? "no brand name"} (generic: ${product.is_generic}): ${formula(product)}, ` +
      `${product.dosage_forms[0]?.name ?? "no form"}, ${product.routes[0]?.name ?? "no route"}`,
  );
}

// 2. The same drug_uuid means the same formula.
console.log(a.drug_uuid === b.drug_uuid ? "Same formula" : "Different formulas");
