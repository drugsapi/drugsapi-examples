# Get full prescribing information / label text

Look up a product by its regulator code, then read its prescribing information, section by section, with `GET /products/{product_uuid}/label`. The default is the US label of Lipitor 10 mg.

Walkthrough with the full responses: **[Get full prescribing information / label text](https://drugsapi.com/reference/examples/label-text?utm_source=github&utm_medium=repo&utm_campaign=seo-2026-12&utm_content=drugsapi-examples)**

## The request

```bash
curl "https://api.drugsapi.com/v1/products/PRODUCT_UUID/label?section=contraindications" \
  -H "Authorization: Bearer $DRUGSAPI_KEY"
```

## Run it

From the root of this repository:

```bash
export DRUGSAPI_KEY=your_key

./label-text/example.sh [TYPE:value] [section]
python label-text/example.py [TYPE:value] [section]
node label-text/example.mjs [TYPE:value] [section]
```

The arguments are optional. Example output (shortened; the data changes as regulators publish updates):

```
Lipitor (FDA, language: en)
Sections: adverse_reactions, contraindications, drug_interactions, indications_and_usage, information_for_patients, warnings_and_precautions, dosage_and_administration

4 CONTRAINDICATIONS •Acute liver failure or decompensated cirrhosis [see Warnings and Precautions (5.3)] •Hypersensitivity to atorvastatin or any excipients in LIPITOR. Hypersen...
```

## Good to know

- The text is in the language of the market. Try `AEMPS_NREGISTRO:61718` for a Spanish label.
- Some labels are plain text and others are HTML. Read `format` on each section before you display it.
- Section names vary by regulator. Read `available_sections` before asking for one.
- Add `?section=` to receive a single section and a smaller response.
