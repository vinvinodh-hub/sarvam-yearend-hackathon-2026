# Database schema

See [001.sql](../migrations/001.sql) for column order, checks and indexes. schema_versions records filenames and SHA-256 checksums. Add zero-padded migrations in increasing order.

| Tables | Contract |
|---|---|
| products, moves | SKU key, nonnegative stock and prices, signed deltas linked to SKU. A trigger rejects movement update, delete and truncate. |
| drafts, idem | Actor-owned JSON text snapshots expire after 30 minutes. Operation and key identify the saved request digest and response. |
| sales | Unique receipt, payment, total and historical JSON lines. |
| orders, order_lines | Unique order number. Composite PO and SKU key. Received lies between zero and ordered. |
| invoices, invoice_files | Unique SHA-256 digest, provider job and result. One bytea per uploaded invoice, maximum 10 MiB. |
| receipts | PO reference, unique optional invoice reference and normalized supplier invoice identity, accepted lines. |
| users, sessions | Owner or staff, salted scrypt verifiers, hashed session token and epoch millisecond expiry. |
| audit | Actor, action, reference and time. Historical actor names survive account replacement. |

Legacy timestamps remain ISO text. Money is BIGINT paise, quantity BIGINT thousandths. Integer aggregate results and int8 must fit JS safe integers. Line multiplication and half-up rounding use BigInt. No floating currency values are persisted.
