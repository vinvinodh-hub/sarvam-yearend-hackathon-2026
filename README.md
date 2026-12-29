# Shop Pilot AI

## Current main release · 29 Dec 2026

[PR #3](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/3) merged `feature/billing-mobile-voice-history` into `main` with a merge commit, preserving all feature commits. The application merge commit is `a3e3a40a7340e6b332d03b5987938aa1a2073097`. [Push CI 52504258720](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52504258720), [PR CI 52504323907](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52504323907), and [main CI 52504604990](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52504604990) all passed `npm run check`, `npm test` (23 isolated synthetic PostgreSQL tests), and `npm run test:browser` (mocked provider, Chrome). A fresh local test attempt was blocked by host shared-memory exhaustion during embedded PostgreSQL initialization; local syntax checking passed. This report-only follow-up does not change application code.

The existing [Singapore Render pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) reported deploy `dep-dcpp1f2vcj2c73cbf4mg` for the exact `main` merge commit **live** on 29 Dec 2026. The service remained in Singapore, tracked `main`, and had auto-deploy off. Read-only hosted Chrome checks passed: live, ready, health and sign-in returned 200; anonymous account, product and invoice requests returned 401; no page errors. Health reported version 0.1.0 and numeric build 36. At 360 px width, the login had no horizontal overflow; the footer links and accessible password toggle worked. These checks did not authenticate or exercise hosted billing, history, voice, stock changes or provider calls. The earlier feature deployment of `b6a7436` with build 35 is historical.

The release includes mobile billing, billing-page voice entry and bill edits, minimum quantity 1, server-paginated full-history bill search and the login update. Human confirmation, database prices and stock checks remain authoritative. Next gates: authenticated hosted acceptance of billing/history, live Saaras and Document AI validation with separate approval, invoice-inclusive restore, managed backup retention, runtime grants and monitoring. Item-name substring search scans stored sale lines server-side and may need an index at larger scale. No live Sarvam call or hosted sale was made for this release.

## Historical Phase 7 release status

### Verified release checkpoint · 28 Dec 2026

PR [#1](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/1) merged `feature/phase-7-pilot-readiness` into `main` with GitHub's merge-commit method. The merge commit is `5c9556fca6daf89f6519c8a3c16941a67d1589bc` and preserves all feature commits. Both workflow runs for PR head `584efeb` passed. The earlier recovery CI run for `3af04be` also passed. Render reported the exact merge commit **live** on the existing [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) on 28 Dec 2026. Read-only hosted Chrome checks returned HTTP 200 for live, ready and health, and HTTP 401 for anonymous account, product and invoice requests. The user reported an authenticated smoke test on the feature deployment in which catalogue search and selection and removing an unmatched item worked. Hosted authenticated clarification was not independently automated. Local mocked-provider tests passed 20/20 on isolated PostgreSQL and the browser regression passed. No live Sarvam calls were made for this fix. The `aiConfigured` indicator establishes key presence only. Live Saaras and Document AI verification, invoice-inclusive recovery, managed backup retention, least-privilege database access and monitoring remain open.

## Historical notes · dated checkpoints

# Shop Pilot AI · ZVERZE SOLUTIONS
**Speak. Sell. Simplify.** — Sarvam Year-End Hackathon 2026, Track 5

A single-shop, voice-first retail operations pilot for an electrical shop. The local implementation follows the guide's domain and confirmation model. The hosted pilot has 32 synthetic products and one approved ₹330 UPI example. No payment was collected. The demo sequence below assumes a fresh local catalogue.

## Version and build number

The app version is `version` in `package.json`. The numeric `build` field is generated from the Git commit count. Before committing a change that should have a new build number, run `npm run build:stamp`: it writes the current `git rev-list --count HEAD` plus one, matching the next source commit. A later PR merge or report-only commit can have a different Git commit count while retaining that source build number. The server reads both fields from `package.json`, which is included in the Docker image, and sends them to the login page and sidebar through `/api/v1/health`. Re-run the stamp command before each later build commit; no commit hash is displayed as a build number.

## Run locally

Use Node 22.13+ and PostgreSQL 17. With Docker Compose installed, run these commands from the repository root.

```sh
npm ci
docker compose up -d --build
docker compose exec app npm run db:seed
```

Open http://localhost:8080 and use owner / pilot-owner-demo or staff / pilot-staff-demo for this local synthetic instance only. Compose migrates on startup. Seed once on an empty catalogue. The named volume survives container replacement. Compose intentionally uses local defaults with AI disabled.

For a host Node process, start only the database with `docker compose up -d db`. Set DATABASE_URL locally as shown in .env.example without overwriting existing settings. Run `npm run db:migrate`, then `npm run db:seed` only for a new demo, then `npm start`. Import and seeding are mutually exclusive. See the [migration guide](docs/database-migration-guide.md).

## Live AI requires separate approval

After approval, use `npm run smoke:ai` locally with development dependencies. Optional arguments are `--audio ./sample.wav --invoice ./sample.pdf`. Use authorized synthetic files only.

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
Responsive browser UI → authenticated HTTP API → intent router / bounded Sarvam adapters → transaction domain → managed or local PostgreSQL. The server uses exact paise and thousandths of quantities. Confirmations use stored drafts, actor ownership, expiration and idempotency keys. Transactions commit stock movements and corresponding records together. No AI-generated prices or uncontrolled writes. Single shop only.

- frontend/ — responsive dashboard, billing, catalogue, inventory, orders, receiving, print receipt
- backend/domain.mjs — business transactions, audit ledger, sessions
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
Run `npm run test:browser` with Chrome installed. Tests use temporary PostgreSQL and mocked or disabled providers. The local test server needs shared memory and loopback sockets. CI uses a dedicated PostgreSQL service.

## Deployment

The canonical [Blueprint](render.yaml) defines the existing paid resources. The [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) reports `main` merge commit `a3e3a40` live; this report-only follow-up does not change application code. Automatic sync and service auto-deploy are disabled. The hosted catalogue was entered through the authenticated owner API. Use the generated Render credentials for hosted access. Read the [migration report](POSTGRESQL_MIGRATION_REPORT.md), [deployment checklist](docs/render-deployment-guide.md) and [restore procedure](docs/backup-restore.md) first. Three local live calls verified English draft creation and Tamil speech output. Tamil mixed-language intent returned clarification. The hosted service remains in manual mode.

## Product clarification

The assistant matches spoken or typed product descriptions against catalogue names, SKUs, categories and aliases. Unmatched phrases appear in red. Ambiguous phrases show candidate buttons. Selecting a candidate adds that product to the cart for price and quantity review. Payment must be selected before review, and stock changes only after confirmation.
