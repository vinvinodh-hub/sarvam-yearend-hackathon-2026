# Import rehearsal

1. Stop source writes. Use an authorized, consistent synthetic SQLite backup made with the SQLite backup API and a matching directory of invoice files named by UUID. Keep the original untouched. Do not copy an open WAL database as a single file.
2. Point the local DATABASE_URL at a new isolated empty PostgreSQL database. Run npm ci and npm run db:migrate. Leave the server stopped and skip demo seeding.
3. Run `npm run db:import -- /path/to/synthetic.db /path/to/synthetic-invoices`. The utility opens SQLite read-only, requires the baseline column layout and locks destination tables for the transfer. It rejects existing rows, foreign key violations, missing or mismatched files, incorrect sale totals and movement discrepancies. Failure rolls back the transaction.
4. Compare printed table counts and paise against the source. Inspect representative PO lines and receipts. Check the reconciliation query in [backup and restore](backup-restore.md). Verify login and read-only history after starting the app.
5. Users and sessions are intentionally excluded. Recreate owner and staff through startup with fresh managed passwords. Actor names, draft timestamps, identifiers and retry records remain unchanged. Review outstanding drafts and provider jobs before allowing writes.

Rollback before cutover by leaving the failed target isolated and resuming the previous application with the original source. After new writes, pause traffic, preserve both stores and reconcile changes before any switch. There is no reverse synchronization. The importer is for staging only.
