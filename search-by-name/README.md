# Search drugs by name

Search formulas by brand or ingredient name with `GET /drugs?q=`, then read the full detail of one of them with `GET /drugs/{drug_uuid}`.

Walkthrough with the full responses: **[Search drugs by name](https://drugsapi.com/reference/examples/search-by-name?utm_source=github&utm_medium=repo&utm_campaign=seo-2026-12&utm_content=drugsapi-examples)**

## The request

```bash
curl "https://api.drugsapi.com/v1/drugs?q=ibuprofen&pageSize=5" \
  -H "Authorization: Bearer $DRUGSAPI_KEY"
```

## Run it

From the root of this repository:

```bash
export DRUGSAPI_KEY=your_key

./search-by-name/example.sh [name]
python search-by-name/example.py [name]
node search-by-name/example.mjs [name]
```

The arguments are optional. Example output (shortened; the data changes as regulators publish updates):

```
192 formulas match. First 5:
  02c5bb50-2faf-43ef-9492-c0239918b7f5  ibuprofen 300 mg + Codeine phosphate 20 mg, Modified-release tablet
  05b2cbd4-0619-4f67-a899-ec2317e9abe0  ibuprofen 100 mg/5mL, Oral suspension
  0658b63e-573d-48f8-b4b7-95b35419d6f1  Ibuprofen Lysine, Film-coated tablet
  07fe5ae1-d22f-4535-9d84-87f1950988d4  ibuprofen 100 mg/5mL, Oral drops, suspension
  09b35b1e-31e7-4d3f-8b09-7e3eb999c76f  ibuprofen 50 mg/1 g, Cream

ibuprofen 300 mg + Codeine phosphate 20 mg: 1 authorization(s) in GB
```

## Good to know

- Each strength and dosage form is a separate formula with its own `drug_uuid`.
- The search also returns combinations that contain the ingredient. Check `is_combination`, or add `is_combination=false`.
