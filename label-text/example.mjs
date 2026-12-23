// Get full prescribing information / label text
// https://drugsapi.com/reference/examples/label-text
//
// Usage: export DRUGSAPI_KEY=your_key && node label-text/example.mjs [TYPE:value] [section]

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

const [code = "NDC_PRODUCT:58151-155", section = "contraindications"] = process.argv.slice(2);

// 1. Look up the product by its regulator code, given as TYPE:value.
const separator = code.indexOf(":");
const { data: found } = await api("/products", {
  params: { identifier_type: code.slice(0, separator), identifier_value: code.slice(separator + 1) },
});
if (found.length === 0) {
  console.error(`No product found for ${code}`);
  process.exit(1);
}
const product = found[0];

// 2. Read its label.
const { data: label } = await api(`/products/${product.product_uuid}/label`);
console.log(`${product.brand_names[0] ?? "no brand name"} (${label.regulator_code}, language: ${label.language})`);
console.log(`Sections: ${label.available_sections.join(", ")}`);

// 3. Print one section.
console.log(`\n${label.sections[section]?.text ?? `This label has no section named ${section}`}`);
