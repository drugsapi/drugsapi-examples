# Find generic alternatives to a brand

Find a brand with `GET /products?q=`, take its `drug_uuid`, and list the products that share the same formula and are declared as generics.

Walkthrough with the full responses: **[Find generic alternatives to a brand](https://drugsapi.com/reference/examples/find-generics?utm_source=github&utm_medium=repo&utm_campaign=seo-2026-12&utm_content=drugsapi-examples)**

## The request

```bash
curl "https://api.drugsapi.com/v1/products?q=Lipitor&country=US" \
  -H "Authorization: Bearer $DRUGSAPI_KEY"

curl "https://api.drugsapi.com/v1/products?drug_uuid=DRUG_UUID&country=US&is_generic=true" \
  -H "Authorization: Bearer $DRUGSAPI_KEY"
```

## Run it

From the root of this repository:

```bash
export DRUGSAPI_KEY=your_key

./find-generics/example.sh [brand] [country]
python find-generics/example.py [brand] [country]
node find-generics/example.mjs [brand] [country]
```

The arguments are optional. Example output (shortened; the data changes as regulators publish updates):

```
Lipitor: Atorvastatin calcium trihydrate 40 mg/1
64 declared generics. First 10:
  Atorvastatin Calcium, Direct_RX
  Atorvastatin Calcium, A-S Medication Solutions
  Atorvastatin calcium, NorthStar RxLLC
  ATORVASTATIN CALCIUM, Bryant Ranch Prepack
  Atorvastatin calcium, Lifestar Pharma LLC
  Atorvastatin Calcium, Biocon Pharma Inc.
  ATORVASTATIN CALCIUM, NuCare Pharmacueticals, Inc.
  ATORVASTATIN CALCIUM, NorthStar RxLLC
  Atorvastatin calcium, holder not published
  ATORVASTATIN CALCIUM, Cipla USA Inc.
```

## Good to know

- A brand search also returns line extensions: "Advil" matches "Advil PM", which has a different formula. The scripts keep only exact brand names.
- Every strength is a separate formula. The scripts use the first one returned.
- Not every regulator declares generics. In those markets, remove `is_generic=true` and review the full list.
