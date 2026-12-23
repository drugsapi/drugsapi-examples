// Check drug-drug interactions
// https://drugsapi.com/reference/examples/drug-interactions
//
// Usage: export DRUGSAPI_KEY=your_key && node drug-interactions/example.mjs [TYPE:value TYPE:value ...]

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

const args = process.argv.length > 2 ? process.argv.slice(2) : ["NDC_PRODUCT:0003-0893", "DIN:00010405"];
const drugs = args.map((arg) => {
  const [type, ...value] = arg.split(":");
  return { type, value: value.join(":") };
});

// 1. Check every pair in one call. Results come ordered, most severe first.
const { data: result } = await api("/interactions/check", { body: { drugs } });
for (const item of result.interactions) {
  const pair = `${item.substance_a.name} + ${item.substance_b.name}`;
  console.log(`${item.severity ?? "unrated"}: ${pair} (action: ${item.action_code ?? "not specified"})`);
}
for (const item of result.unresolved) {
  console.log(`NOT CHECKED: ${item.value} (${item.reason})`);
}
console.log(
  `${result.no_assertion_found_for.length} pairs with no recorded interaction. This does not mean they are safe.`,
);

// 2. Read the evidence behind the most severe interaction.
if (result.interactions.length > 0) {
  const { data: detail } = await api(`/interactions/${result.interactions[0].id}`);
  console.log();
  for (const source of detail.evidence) {
    const text = source.verbatim ?? "text not redistributable under the source licence";
    console.log(`${source.source_type} (${source.source_jurisdiction}): ${text}`);
  }
}
