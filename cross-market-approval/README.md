# Check if a drug is approved across multiple markets

Search a drug by name, choose the single-ingredient formula present in the most markets, and list where it is authorized. The list is in `authorizations` on `GET /drugs/{drug_uuid}`.

Walkthrough with the full responses: **[Check if a drug is approved across multiple markets](https://drugsapi.com/reference/examples/cross-market-approval?utm_source=github&utm_medium=repo&utm_campaign=seo-2026-12&utm_content=drugsapi-examples)**

## The request

```bash
curl "https://api.drugsapi.com/v1/drugs/DRUG_UUID" \
  -H "Authorization: Bearer $DRUGSAPI_KEY"
```

## Run it

From the root of this repository:

```bash
export DRUGSAPI_KEY=your_key

./cross-market-approval/example.sh [name]
python cross-market-approval/example.py [name]
node cross-market-approval/example.mjs [name]
```

The arguments are optional. Example output (shortened; the data changes as regulators publish updates):

```
ibuprofen 200 mg/1, Tablet
  CA (HC): 47 authorizations, status: Approved, Cancelled Post Market, Cancelled Pre Market, Dormant, Marketed
  ES (AEMPS): 2 authorizations, status: 3, 4
  FR (ANSM): 2 authorizations, status: Autorisation active
  GB (MHRA): 68 authorizations, status: 0001, 0009
  US (FDA): 74 authorizations, status: ANDA, OTC MONOGRAPH DRUG
```

## Good to know

- The result covers one formula: one strength and one dosage form. A market missing here may authorize another strength.
- The search reads the first 100 formulas. For names with more matches, request the next pages.
- `current_status` is the wording or code of each regulator, so values differ between markets. Not every authorization is active: check it before treating a market as available.
- See the [coverage page](https://drugsapi.com/coverage?utm_source=github&utm_medium=repo&utm_campaign=seo-2026-12&utm_content=drugsapi-examples) for the markets included.
