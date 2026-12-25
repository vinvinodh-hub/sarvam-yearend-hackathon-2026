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
- Preserve the local runnable baseline while planning migration to React/TypeScript, FastAPI and PostgreSQL when the environment supports it.
- Do not claim live Sarvam usage or deployment without actually verifying the connection or deployed URL.
- Before public deployment, establish HTTPS, managed credentials, backups, production database, role/security review and actual browser verification.

## Next milestone
Complete live Sarvam verification with an account-provided key stored only in .env:
`npm run smoke:ai` tests Tamil/English intent and speech output; supply an authorized synthetic audio file and invoice for the other adapters.
Then run browser workflows on localhost and prepare verified deployment.
