# Brandhive — Flagship Website (`brandhivegroup.com`)

Production static site for **BRANDHIVE (Pty) Ltd** (`Reg: 2023/600087/07` · `CSD: MAAA1734887`), a **Southern African Commercial Trade House & Principal Supply Group** anchored in South Africa and serving SADC procurement corridors (`Namibia`, `Botswana`, `Zambia`, `Mozambique`). Built on the Brandhive Brand OS (`tokens.css` + `site.css` + zero runtime JS/CSS CDN frameworks).

- **Operations & Partnerships:** `admin@brandhivegroup.com`
- **Procurement & Supplier RFQ Desk:** `rfq@brandhivegroup.com`

## CI Verification Gates
- `node scripts/verify-email-thread-continuity.mjs` — verifies mailbox & thread-continuity rules across HTML pages and agent docs.
- `node scripts/verify-trade-house-positioning.mjs` — enforces Southern African Commercial Trade House positioning and blocks `"AI company"`, `"AI-native"`, `"AI-powered"`, `"autonomous agents"`, and `"self-serve marketplace"` labels across HTML pages and `offering.json`.

## Public site checks

Run `node scripts/verify-public-pages.mjs` to check shared navigation, static links, fragments, assets and form destinations. Regenerate `assets/site-utilities.css` after changing utility classes using the command in `scripts/site-utilities.css`.

For browser testing, the local preview validates fields and keeps submissions off the production service. To test real receipts, use a loopback copy of the intake service with temporary state and bus directories. Serve the site at `http://127.0.0.1:8799` and append `?intake_base=http://127.0.0.1:8788` to a form page, adjusting the API port as needed.
