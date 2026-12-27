# Shop Pilot AI — Codex project instructions

Project: ZVERZE SOLUTIONS, Sarvam Year-End Hackathon 2026, Track 5.
Primary languages: Tamil and English. Pilot: one small electrical retail shop.
Use the original architecture and development guide as the primary design reference; see docs/implementation-plan.md and docs/test-results.md.

## Development workflow
- Make changes directly in this folder; keep README and verification results current.
- Run `npm run check` and `npm test` after modifications.
- Use synthetic data only. Never read out, commit, log or expose .env, API keys, private invoices or the data directory.
- Do not use AI output to execute uncontrolled writes. Prices and inventory come from database; a human confirms persisted drafts.
- Maintain atomic stock movements, idempotency, price revalidation, authorization and receipt integrity; test conflicts and retries.
- Keep Node 22, browser JS/CSS and PostgreSQL. Add new numbered SQL migrations and preserve applied checksums. Use the transaction client for all writes. Run npm run test:browser for retail changes.
- Do not claim live Sarvam usage or deployment without actually verifying the connection or deployed URL.
- Before public deployment, establish HTTPS, managed credentials, backups, production database, role/security review and actual browser verification.

## Next milestone
The initial Singapore pilot was approved and deployed. Obtain approval before further paid resources or changes to the original demo. Phase 4 needs separate billable API approval. Never seed production or target a shared database with tests. See POSTGRESQL_MIGRATION_REPORT.md.
