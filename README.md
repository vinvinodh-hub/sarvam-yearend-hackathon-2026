# Shop Pilot AI · ZVERZE SOLUTIONS
**Speak. Sell. Simplify.** — Sarvam Year-End Hackathon 2026, Track 5

A single-shop, voice-first retail operations pilot for an electrical shop. The local implementation follows the guide's domain and confirmation model. It is a **development MVP**, not an independently verified production deployment.

## Run on your Mac
Requires Node.js 22.13+ (Node 22.16 was used for tests). No npm install is needed.

```sh
cd shop-pilot-ai
cp .env.example .env
npm start
```

Navigate to http://localhost:8080. Default development logins:
- Owner: `owner` / `pilot-owner-demo`
- Staff: `staff` / `pilot-staff-demo`

Set `OWNER_PASSWORD` and `STAFF_PASSWORD` to unique passwords in .env. The database and private uploaded invoices are stored in data/; never commit data/ or .env. Change the credentials before exposing the server. To start clean, stop the server and move the data directory out of the project (do not delete business data).

## Enable real Sarvam AI
1. Create a Sarvam API key in your account and set `SARVAM_API_KEY` in local .env. Do not paste it into source or chat.
2. The long-form providers are configured using `SARVAM_LLM_MODEL`, `SARVAM_STT_MODEL`, `SARVAM_TTS_MODEL`, and `SARVAM_TTS_SPEAKER`.
3. Restart server. The header shows **AI configured** if the secret exists (not proof of provider availability).
4. Speak a 30-second-or-shorter command or type a request in Tamil/English. Review and confirm the cart. Upload a synthetic invoice to start Document AI, poll status and manually reconcile with an outstanding PO; AI never changes stock.
5. Test each API against synthetic input and record real requests and response outcomes. A missing key or unavailable provider returns a clear manual-fallback message.

Provider reference links (verified 25 Dec 2026):
- Saaras REST: https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/rest-api
- 105B chat: https://docs.sarvam.ai/api/token-factory/chat-completions
- Document AI Extract: https://docs.sarvam.ai/doc-ai/extract/overview
- Bulbul REST: https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/rest-api

## Demo sequence
1. Sign in as owner. Dashboard counts reflect actual database rows.
2. Add 2 × 9W LED bulb and 5 m × 1.5 sq.mm copper wire. Select UPI, review, confirm. Receipt total ₹330; stock is now 6 bulbs and 95 m wire.
3. View stock history and low-stock suggestions. Create a PO for Bright Electricals with 20 bulbs; approve and mark ordered after actual placement.
4. Select the order in Receiving and enter 5 accepted bulbs. Review and confirm. Order is partially received, 15 outstanding, and stock is 11 bulbs.
5. View the receipt and print/PDF from the browser. If AI is configured, try spoken confirmation.
6. Test the invoice path with an authorized synthetic PDF/image. Verify supplier and SKU/quantity mismatches before entering accepted quantities. Source files are private; extract and physical receipt remain separate.

## Architecture
Responsive browser UI → authenticated HTTP API → intent router / bounded Sarvam adapters → transaction domain → persistent SQLite. The server uses exact paise and thousandths of quantities. Confirmations use stored drafts, actor ownership, expiration and idempotency keys. Transactions commit stock movements and corresponding records together. No AI-generated prices or uncontrolled writes. Single shop only.

- frontend/ — responsive dashboard, billing, catalogue, inventory, orders, receiving, print receipt
- backend/domain.mjs — SQLite schema, business transactions, audit ledger, sessions
- backend/server.mjs — HTTP routing, validation, auth and private files
- backend/sarvam.mjs — direct Sarvam REST providers
- tests/ — unit, simulated HTTP API and mock-provider contract tests
- docs/ — implementation and verification notes
- sample_data/ — synthetic catalogue

## Test
```sh
npm run check
npm test
```
All automated tests use transient test databases. Provider tests mock HTTP deliberately; they do not demonstrate live Sarvam usage.

## Container and deployment
A Dockerfile and Compose file are included as a reproducible **local** container option (not executed in this environment). With Docker installed and .env configured: `docker compose up --build`. The compose file binds to localhost, with a persistent data volume. The production environment flag refuses startup without strong passwords and an HTTPS APP_ORIGIN; TLS must be terminated by an HTTPS reverse proxy. Do not expose this MVP publicly until the production checklist below is completed.

## Production and remaining work
- Migrate to PostgreSQL with migrations, tenant scopes, constraints and transactional locking; managed auth and deployment secret management. The recommended React/TypeScript/FastAPI stack was unavailable in the sandbox (blocked registry network), so this initial tested slice uses Node built-ins and browser JS. SQLite is an experimental Node runtime API.
- Complete Tamil UI localization (primary navigation and dashboard labels translated; many operational labels still English). Validate Tamil, English and code-mixed STT on real scripted utterances.
- Live API smoke testing, actual provider quotas, structured result/annotation review, retry policy and provider metrics. Test extraction with actual synthetic invoices. UI supports manual SKU reconciliation against the PO; automatic discrepancies, unplanned receiving and controlled split-invoice review are future work.
- Catalogue create is implemented; editing prices and units, supplier master data, cancellation/return/reversal workflows and GST compliance require more work. Receipt is not a tax invoice. Credit/payments/WhatsApp integration and offline sync intentionally excluded.
- Run browser E2E, accessibility, mobile and performance checks; server binding was denied by the execution sandbox, so actual browser rendering and microphone use could not be verified.
- Complete audit/security review, upload retention/deletion, malware screening, durable rate limiting, backups/restore, CSRF/security testing and deployment monitoring.
- Confirm real business data with the owner before any pilot. No public deployment has been made.

Phase 2 verification inventory and remaining work are tracked in [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md) and [ROADMAP.md](ROADMAP.md). Verified checks and limitations are tracked in docs/test-results.md. Phase 3 has not started and awaits user approval.

## Codex continuation checkpoint
This folder is the active local Codex project. After setting your Sarvam key in .env, run:

```sh
npm run smoke:ai
# Optional authorized synthetic test inputs:
npm run smoke:ai -- --audio ./sample-command.wav --invoice ./sample-invoice.pdf
```

This command makes real billed Sarvam requests, checks both English and Tamil billing intent against a temporary in-memory catalogue, and verifies Bulbul's audio response. The optional inputs exercise Saaras and Document AI; their contents are sent to Sarvam. The script never commits sales or changes the persistent shop database. A successful provider response is not proof of transcription or extraction accuracy; review results separately. The key is never printed.
