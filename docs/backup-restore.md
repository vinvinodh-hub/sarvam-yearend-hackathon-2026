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
