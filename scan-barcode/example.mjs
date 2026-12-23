// Look up a product by barcode
// https://drugsapi.com/reference/examples/scan-barcode
//
// Usage: export DRUGSAPI_KEY=your_key && node scan-barcode/example.mjs [code]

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

const code = process.argv[2] ?? "0049-3450-19";

// 1. Resolve the code. Send it exactly as scanned.
const { data } = await api(`/barcode/${encodeURIComponent(code)}`);
const { query, matches } = data;
console.log(`${matches.length} match(es) for ${query.raw} (${query.detected_format ?? "unknown format"})`);
for (const match of matches) {
  console.log(
    `  ${match.brand_names[0] ?? "no brand name"}, ${match.country_code}, ${match.id_type}: ${match.description}`,
  );
}

// 2. Read the full product record of the first match.
if (matches.length > 0) {
  const { data: product } = await api(`/products/${matches[0].product_uuid}`);
  console.log(
    `\n${product.brand_names[0] ?? "no brand name"}, ${product.mah_name ?? "holder not published"}, ` +
      `status ${product.current_status}, ${product.packages.length} package(s)`,
  );
}
