# Find all authorized products for an active ingredient

Resolve an ingredient name to its substance record with `GET /substances?inn=`, list the formulas that contain it with `GET /drugs?q=`, then list the products of one formula with `GET /products?drug_uuid=`.

Walkthrough with the full responses: **[Find all authorized products for an active ingredient](https://drugsapi.com/reference/examples/products-by-inn?utm_source=github&utm_medium=repo&utm_campaign=seo-2026-12&utm_content=drugsapi-examples)**

## The request

```bash
curl "https://api.drugsapi.com/v1/substances?inn=metformin" \
  -H "Authorization: Bearer $DRUGSAPI_KEY"

curl "https://api.drugsapi.com/v1/drugs?q=metformin&country=US" \
  -H "Authorization: Bearer $DRUGSAPI_KEY"
```

## Run it

From the root of this repository:

```bash
export DRUGSAPI_KEY=your_key

./products-by-inn/example.sh [inn] [country]
python products-by-inn/example.py [inn] [country]
node products-by-inn/example.mjs [inn] [country]
```

The arguments are optional. Example output (shortened; the data changes as regulators publish updates):

```
metformin: UNII 9100L32L2N, CAS 657-24-9, substance_uuid b1659109-b1d4-4502-b33f-5c620247e894
90 formulas in US. First 5:
  Metformin hydrochloride 850 mg/1, Film-coated tablet
  CANAGLIFLOZIN 50 mg/1 + Metformin hydrochloride 1000 mg/1, Film-coated tablet
  Metformin hydrochloride 500 mg/1 + Pioglitazone Hydrochloride 15 mg/1, Tablet
  linagliptin 2.5 mg/1 + Metformin hydrochloride 1000 mg/1, Prolonged-release film-coated tablet
  CANAGLIFLOZIN 50 mg/1 + Metformin hydrochloride 500 mg/1, Film-coated tablet
24 products share the first formula. First 5:
  Metformin Hydrochloride, NCS HealthCare of KY, LLC dba Vangard Labs
  Metformin Hydrochloride, holder not published
  Metformin Hydrochloride, Laurus Labs Limited
  Metformin Hydrochloride, A-S Medication Solutions
  METFORMIN HYDROCHLORIDE, Zydus Pharmaceuticals USA Inc.
```

## Good to know

- The `inn` filter also matches salts and related substances. The scripts keep the exact name.
- The scripts list formulas with `q`, not `ingredient`. US products often name the salt ("Metformin hydrochloride") and carry no INN, so the `ingredient` filter, which matches INNs, leaves them out.
- `q` also matches brand names, so check `ingredients` in the results.
