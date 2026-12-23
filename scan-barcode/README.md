# Look up a product by barcode

Send a pack code exactly as scanned to `GET /barcode/{code}` (NDC, UPC-12, EAN-13 or GTIN-14), then read the product it identifies with `GET /products/{product_uuid}`.

Walkthrough with the full responses: **[Look up a product by barcode](https://drugsapi.com/reference/examples/scan-barcode?utm_source=github&utm_medium=repo&utm_campaign=seo-2026-12&utm_content=drugsapi-examples)**

## The request

```bash
curl "https://api.drugsapi.com/v1/barcode/0049-3450-19" \
  -H "Authorization: Bearer $DRUGSAPI_KEY"
```

## Run it

From the root of this repository:

```bash
export DRUGSAPI_KEY=your_key

./scan-barcode/example.sh [code]
python scan-barcode/example.py [code]
node scan-barcode/example.mjs [code]
```

The arguments are optional. Example output (shortened; the data changes as regulators publish updates):

```
1 match(es) for 0049-3450-19 (NDC-10)
  Diflucan, US, NDC: 1 BOTTLE in 1 CARTON (0049-3450-19)  / 35 mL in 1 BOTTLE

Diflucan, Roerig, status NDA, 1 package(s)
```

## Good to know

- One code can return more than one match.
- Try `5013457012170` (an EAN-13 on an Irish pack) or `00343598823140` (a GTIN-14 that encodes an NDC).
- Product codes such as a Canadian DIN are not pack codes. Look them up with `GET /products?identifier_type=DIN&identifier_value=`.
