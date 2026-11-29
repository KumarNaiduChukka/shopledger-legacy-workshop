# ShopLedger workshop

## Stack

Node.js with CommonJS, Express 4 and body-parser. The browser uses plain HTML,
CSS and JavaScript. The app stores its data in `data/db.json`.

## Module map

- `routes/products.js` serves products and coupons.
- `routes/orders.js` lists, retrieves, places and cancels orders.
- `routes/customers.js` lists Khata accounts and records settlements.
- `routes/reports.js` serves reports, pricing previews and the admin export.
- `lib/coupons.js` normalizes, validates and calculates coupon discounts.
- `lib/dates.js` formats dates and derives comparison keys and fiscal years.
- `lib/inventory.js` checks availability and handles stock and reservations.
- `lib/invoice.js` calculates invoice figures and renders printable HTML.
- `lib/ledger.js` manages Khata balances, charges and settlements.
- `lib/orders.js` creates, finds, filters and cancels orders.
- `lib/pricing.js` calculates checkout totals and per-line breakdowns.
- `lib/reports.js` builds the dashboard and GST reconciliation.
- `lib/store.js` reads and writes the JSON database and appends audit entries.
- `lib/tax.js` resolves GST slabs and splits CGST and SGST.

## Commands

- Install the existing dependencies with `npm install`.
- Start with `npm start`. For workshop reproduction use a temporary copy and `PORT=3100 npm start`.
- Run tests with `node --test`.

## Rules

1. Write characterization tests before changing behavior.
2. Keep production edits within the ticket's allowed modules.
3. Use in-memory test data. Never read or write `data/db.json` in tests.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

Invoice and GST mismatch. Allowed production files are `lib/invoice.js` and
`lib/tax.js` if needed. The workshop test file is `test/invoice.test.js`.
