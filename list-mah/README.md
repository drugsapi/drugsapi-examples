# List all marketing authorization holders for a formula

Choose the single-ingredient formula with the most authorizations, page through its products with `GET /products?drug_uuid=`, and count them by marketing authorization holder.

Walkthrough with the full responses: **[List all marketing authorization holders for a formula](https://drugsapi.com/reference/examples/list-mah?utm_source=github&utm_medium=repo&utm_campaign=seo-2026-12&utm_content=drugsapi-examples)**

## The request

```bash
curl "https://api.drugsapi.com/v1/products?drug_uuid=DRUG_UUID&pageSize=100&page=1" \
  -H "Authorization: Bearer $DRUGSAPI_KEY"
```

## Run it

From the root of this repository:

```bash
export DRUGSAPI_KEY=your_key

./list-mah/example.sh [name]
python list-mah/example.py [name]
node list-mah/example.mjs [name]
```

The arguments are optional. Example output (shortened; the data changes as regulators publish updates):

```
ibuprofen 100 mg/5mL, Oral suspension
201 products, 66 holders, 30 products with no holder. Top 10:
  8  Strategic Sourcing Services (US)
  7  Bryant Ranch Prepack (US)
  7  Rite Aid Corporation (US)
  6  BETTER LIVING BRANDS, LLC (US)
  5  BEST CHOICE (VALU MERCHANDISERS COMPANY) (US)
  5  Taro Pharmaceuticals U.S.A., Inc. (US)
  5  Walgreen Company (US)
  4  Amazon.com Services LLC (US)
  4  Amerrisource Bergen (US)
  4  Camber Consumer Care Inc (US)
```

## Good to know

- The scripts group by `mah_uuid`, because the same holder can appear under more than one `mah_name`.
- Some records have no holder. They are counted separately.
- Each page of results is one request against your quota.
