# DrugsAPI examples

Working examples for [DrugsAPI](https://drugsapi.com/?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples), a REST API with medicine data from drug regulators in several markets: products, active ingredients, labels, barcodes and drug-drug interactions.

Each example is a single file you can copy into your project, in curl, Python and JavaScript.

| Example | Code | Walkthrough |
| --- | --- | --- |
| [Search drugs by name](search-by-name) | [curl](search-by-name/example.sh) · [Python](search-by-name/example.py) · [JavaScript](search-by-name/example.mjs) | [Read](https://drugsapi.com/reference/examples/search-by-name?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples) |
| [Find generic alternatives to a brand](find-generics) | [curl](find-generics/example.sh) · [Python](find-generics/example.py) · [JavaScript](find-generics/example.mjs) | [Read](https://drugsapi.com/reference/examples/find-generics?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples) |
| [Check drug-drug interactions](drug-interactions) | [curl](drug-interactions/example.sh) · [Python](drug-interactions/example.py) · [JavaScript](drug-interactions/example.mjs) | [Read](https://drugsapi.com/reference/examples/drug-interactions?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples) |
| [Look up a product by barcode](scan-barcode) | [curl](scan-barcode/example.sh) · [Python](scan-barcode/example.py) · [JavaScript](scan-barcode/example.mjs) | [Read](https://drugsapi.com/reference/examples/scan-barcode?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples) |
| [Check if a drug is approved across multiple markets](cross-market-approval) | [curl](cross-market-approval/example.sh) · [Python](cross-market-approval/example.py) · [JavaScript](cross-market-approval/example.mjs) | [Read](https://drugsapi.com/reference/examples/cross-market-approval?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples) |
| [Find all authorized products for an active ingredient](products-by-inn) | [curl](products-by-inn/example.sh) · [Python](products-by-inn/example.py) · [JavaScript](products-by-inn/example.mjs) | [Read](https://drugsapi.com/reference/examples/products-by-inn?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples) |
| [List all marketing authorization holders for a formula](list-mah) | [curl](list-mah/example.sh) · [Python](list-mah/example.py) · [JavaScript](list-mah/example.mjs) | [Read](https://drugsapi.com/reference/examples/list-mah?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples) |
| [Compare the formula between a brand and its generics](compare-formula) | [curl](compare-formula/example.sh) · [Python](compare-formula/example.py) · [JavaScript](compare-formula/example.mjs) | [Read](https://drugsapi.com/reference/examples/compare-formula?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples) |
| [Get full prescribing information / label text](label-text) | [curl](label-text/example.sh) · [Python](label-text/example.py) · [JavaScript](label-text/example.mjs) | [Read](https://drugsapi.com/reference/examples/label-text?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples) |

## Setup

1. Get an API key. You need a DrugsAPI account with a [plan](https://drugsapi.com/pricing?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples); the key is in your account.
2. Set it as an environment variable:

   ```bash
   export DRUGSAPI_KEY=your_key
   ```

3. Clone this repository and run any example from its root:

   ```bash
   git clone https://github.com/drugsapi/drugsapi-examples.git
   cd drugsapi-examples

   ./search-by-name/example.sh ibuprofen
   python search-by-name/example.py ibuprofen
   node search-by-name/example.mjs ibuprofen
   ```

| Language | Requirements |
| --- | --- |
| curl | bash, curl 7.76 or later and [jq](https://jqlang.org) |
| Python | Python 3.9 or later, and `pip install -r requirements.txt` |
| JavaScript | Node.js 18 or later, no packages |

Each run makes two or three requests, which count against the quota of your plan. `list-mah` makes more: one for each page of 100 products.

## Keep in mind

- **Keep your API key on a server.** Do not ship it in a browser or mobile app, and do not commit it.
- **Errors** return `error.code`, `error.message` and `error.requestId`. Quote the `requestId` when you write to support. On a `429`, wait the seconds given in the `Retry-After` header. See [errors and rate limits](https://drugsapi.com/reference?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples).
- **Attribution.** When a response includes `meta.attributions`, show those notices wherever you display the data.
- **Do not store the UUIDs from the sample output.** Look products up by name or by regulator code, as the examples do.

## Data disclaimer

The data supports clinical and pharmacy software and does not replace a pharmacist or prescriber. Finding no recorded interaction does not mean a combination is safe. Read the [data disclaimer](https://drugsapi.com/legal/disclaimer?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples).

## More

- [API reference](https://drugsapi.com/reference?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples)
- [Markets and data covered](https://drugsapi.com/coverage?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples)
- [MCP server for AI assistants](https://github.com/drugsapi/drugsapi-mcp)
- Help: support@drugsapi.com

## License

The code in this repository is released under the [MIT License](LICENSE). Use of the API and its data is governed by the DrugsAPI [Terms of Service](https://drugsapi.com/legal/terms?utm_source=github&utm_medium=repo&utm_campaign=seo2026&utm_content=drugsapi-examples).
