# Phase 7 current status

The current work is on `feature/phase-7-pilot-readiness`, branched from `main` at `e2fb8a4`. Render reported the Singapore pilot live at `e2fb8a4` before this phase. Its product matching fix is deployed. Hosted AI configuration means a key is present; it does not verify each provider. Phase 7 has not been deployed. The free demo and static preview are retired from the active release path. The hosted synthetic checkout and redeployment persistence were verified in Phase 6. Full invoice-inclusive backup restoration and managed retention remain open. Live Saaras and Document AI remain open.

See [Phase 7 report](../PHASE_7_REPORT.md) and [acceptance plan](phase-7-acceptance.md).

## Historical checkpoints

# Backup and restore

Before cutover, assign an operator, agree recovery time and acceptable data loss, and verify Render backup retention for the chosen plan. Capture a pre-migration snapshot. Schedule encrypted off-service exports and restrict access because dumps include invoice bytes and credential verifiers.

From a trusted private host with PostgreSQL 17 tools and protected libpq service definitions, run outside the repository.

```sh
umask 077
pg_dump --dbname=service=pilot_source --format=custom --no-owner --no-acl --file=pilot.dump
pg_restore --list pilot.dump >/dev/null
pg_restore --dbname=service=pilot_empty_restore --exit-on-error --single-transaction --no-owner --no-acl pilot.dump
```

Restore only into a new empty target. Check schema versions, counts, SUM(sales.total), outstanding order lines, invoice hashes and file coverage. This query must return zero rows.

```sql
SELECT sku FROM products p
WHERE stock IS DISTINCT FROM (SELECT sum(delta) FROM moves WHERE sku=p.sku);
```

Isolate the restored service, invalidate restored sessions and rotate credentials before reopening access. Test sign-in, a known receipt and probes. Record elapsed time and restore point. Obtain approval before switching the internal connection. Retain the old target read-only through acceptance. No restore drill has run yet.

## Singapore pilot rehearsal · 27 December 2026

The Render pre-deploy process ran a PostgreSQL 17 custom-format logical export against the internal database using a read-only connection. It exported the public schema, excluding data in users, sessions, invoices and invoice_files. The synthetic pilot had no invoices. The first attempt to restore into a fresh cluster failed. The retry reused the public schema already created by initdb by filtering that schema entry out of the archive list. It ran pg_restore in a single transaction against a different ephemeral cluster on a private Unix socket with TCP disabled.

The restored copy had 32 products, 34 movements, one UPI sale of 33,000 paise and a matching saved response and receipt. All ledger balances matched. User and session counts were zero. The scratch cluster and temporary export were removed. This demonstrates the synthetic business-record restore path only. No durable export was retained. A managed point-in-time restore, invoice restoration, scheduled exports and retention verification remain separate operational tasks.

See commit afe1595 for the temporary rehearsal tooling. Do not redeploy that image. Its time-limited pre-deploy command was removed in 1aadb2a.

## Phase 7 operational gap

The prior scratch drill excluded invoice bytes, credentials and sessions. An end-to-end recovery drill must include an authorized synthetic invoice and its `invoice_files` bytes, verify the SHA-256 digest, restore into an isolated target, check movement reconciliation and receipt totals, and confirm the service can read the restored document metadata. Do not restore active sessions. Confirm the Render plan's snapshot retention and a measurable recovery point and recovery time before treating managed recovery as accepted.
