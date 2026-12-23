# Check drug-drug interactions

Screen 2 to 25 drugs in one call with `POST /interactions/check`, then read the evidence behind the most severe result with `GET /interactions/{interaction_id}`. The default request mixes a US product code (Eliquis, apixaban) and a Canadian DIN (Tegretol, carbamazepine).

Walkthrough with the full responses: **[Check drug-drug interactions](https://drugsapi.com/reference/examples/drug-interactions?utm_source=github&utm_medium=repo&utm_campaign=seo-2026-12&utm_content=drugsapi-examples)**

## The request

```bash
curl -X POST "https://api.drugsapi.com/v1/interactions/check" \
  -H "Authorization: Bearer $DRUGSAPI_KEY" \
  -H "Content-Type: application/json" \
  -d '{"drugs": [
        {"type": "NDC_PRODUCT", "value": "0003-0893"},
        {"type": "DIN", "value": "00010405"}
      ]}'
```

## Run it

From the root of this repository:

```bash
export DRUGSAPI_KEY=your_key

./drug-interactions/example.sh [TYPE:value TYPE:value ...]
python drug-interactions/example.py [TYPE:value TYPE:value ...]
node drug-interactions/example.mjs [TYPE:value TYPE:value ...]
```

The arguments are optional. Example output (shortened; the data changes as regulators publish updates):

```
major: Apixaban + carbamazepine (action: MODIFY)
0 pairs with no recorded interaction. This does not mean they are safe.

label_spl_nlp (US): Concomitant use of carbamazepine with rivaroxaban, apixaban, dabigatran, and edoxaban (direct acting oral anticoagulants) is expected to result in decreased...
label_spc_nlp (UK): text not redistributable under the source licence
```

## Good to know

- **An empty result does not mean the combination is safe.** It means no interaction is recorded for the pairs checked. Tell your users so.
- Always read `unresolved`: those drugs were not checked at all.
- Accepted types include `drug_uuid`, `product_uuid`, `substance_uuid`, and product and package codes from each regulator. See the [regulator identifiers](https://drugsapi.com/reference/regulator-identifiers?utm_source=github&utm_medium=repo&utm_campaign=seo-2026-12&utm_content=drugsapi-examples).
