# Compare the formula between a brand and its generics

Look up two products by their regulator code and compare `drug_uuid`. If it is the same, both have the same active ingredients, strengths, dosage form and route. The defaults are Lipitor 10 mg and a generic atorvastatin 10 mg, both from the US.

Walkthrough with the full responses: **[Compare the formula between a brand and its generics](https://drugsapi.com/reference/examples/compare-formula?utm_source=github&utm_medium=repo&utm_campaign=seo-2026-12&utm_content=drugsapi-examples)**

## The request

```bash
curl "https://api.drugsapi.com/v1/products?identifier_type=NDC_PRODUCT&identifier_value=58151-155" \
  -H "Authorization: Bearer $DRUGSAPI_KEY"
```

## Run it

From the root of this repository:

```bash
export DRUGSAPI_KEY=your_key

./compare-formula/example.sh [TYPE:value TYPE:value]
python compare-formula/example.py [TYPE:value TYPE:value]
node compare-formula/example.mjs [TYPE:value TYPE:value]
```

The arguments are optional. Example output (shortened; the data changes as regulators publish updates):

```
Lipitor (generic: false): Atorvastatin calcium trihydrate 10 mg/1, Film-coated tablet, Oral use
ATORVASTATIN CALCIUM (generic: true): Atorvastatin calcium trihydrate 10 mg/1, Film-coated tablet, Oral use
Same formula
```

## Good to know

- Excipients are not part of the formula and are not compared.
- A different `drug_uuid` can come from a small difference in how the strength or the salt is recorded. The scripts print both formulas so you can review them.
- Try `NDC_PRODUCT:58151-155 NDC_PRODUCT:58151-156` to compare two strengths.
- The same formula is not a statement of therapeutic equivalence. That is for the regulator to declare.
