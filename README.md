# Shop Pilot AI

## Procurement confirmation work · 29 Dec 2026

On `feature/multilingual-app-support`, the procurement UI explains owner approval, supplier ordering, and reviewed receipt confirmation; synthetic browser coverage exercises that flow. [PR #5](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/5) targets `main` and remains open and unmerged. [Push CI 52579438165](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52579438165) and [PR CI 52579443321](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52579443321) passed on `e14d7df`. Render's existing Singapore pilot reports manual deployment `dep-dcpvasks728c73dd4ebg` **live** on that feature commit; a read-only health check returned version 0.1.0 / build 47. This is a feature-branch deployment, not the final deployment from merged `main`. Local full tests remained blocked by embedded PostgreSQL shared-memory exhaustion. PR review, merge and final `main` deployment remain pending. The main release below is historical evidence.

## Multilingual work in progress · local feature branch

`feature/multilingual-app-support` adds an accessible persisted selector for the 11 documented shared Saaras/Bulbul/105B languages and propagates the chosen code to mocked Saaras, Bulbul and intent requests. The [capability matrix and phased plan](docs/multilingual-plan.md) separates provider documentation from app acceptance. Existing English and partial Tamil UI remain; the other nine UI languages currently fall back to English until reviewed translations and catalogue aliases are supplied. Spoken confirmation is unavailable for those nine until its text is translated. No live provider calls were made for this work; the later manual feature deployment is recorded above. The release status below remains historical for the deployed `main` build.

## Historical main release · earlier 29 Dec 2026

[PR #3](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/3) merged the application changes at `a3e3a40a7340e6b332d03b5987938aa1a2073097`. [PR #4](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/4) changed documentation only; its merge commit `ff57975d7161875302a6e9d3ef1393ba1a86f35b` was the verified release baseline before this documentation update. [GitHub Actions run 52505476189](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52505476189) succeeded on `ff57975`. The application source and version 0.1.0 / numeric build 36 remain from the PR #3 release.

Render's existing [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) tracks `main` with auto-deploy off. Render reported the latest deploy `dep-dcpp3r2vcj2c73cblhpg` **live** on `ff57975`. A read-only hosted Chrome check on 29 Dec 2026 returned 200 for live, ready, health and sign-in, and 401 for anonymous account, product and invoice requests. It did not authenticate, change stock, or call Sarvam. The earlier deploy `dep-dcpp1f2vcj2c73cbf4mg` of `a3e3a40` was also verified live on 29 Dec, but is historical.

The release covers mobile billing, voice item add/edit, minimum quantity 1, paginated bill-history search and the updated login. For the hackathon submission, authenticated hosted billing/history and live voice/provider behavior still need a manual demo check; no demo video was provided. Keep sale confirmation out of rehearsal. Live Saaras and Document AI validation remain unverified; invoice-inclusive restore and managed backup retention are separate later gates. No hosted sale or live Sarvam call was made for this release.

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

## Hackathon submission and safe demo

- **App:** https://shop-pilot-ai-pg-fqjl.onrender.com
- **Code:** https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026
- **Description:** Shop Pilot AI helps one electrical retailer prepare Tamil or English bills from voice or typed requests. Catalogue prices and stock come from PostgreSQL; a person reviews and confirms every sale. It also shows confirmed bill history with search and filters.

**Demo flow (synthetic catalogue only):** Sign in with an authorized account; on a phone-sized viewport open Billing and show the cart and catalogue order. Add a catalogue item, then use a synthetic voice command to add an item and another to edit its quantity if live AI use is authorized and working. Review the resulting draft and database-derived prices; **stop before Confirm**. Open Bill history and search for an existing bill number or item name, then show pagination and payment/date filters. Do not enter credentials in a recording or create a sale for this rehearsal.

**Video capture outline:** (1) Title, shop problem and app URL; (2) brief authenticated mobile Billing view; (3) voice add/edit and human review boundary; (4) bill-history search; (5) closing note on Tamil/English pilot scope. Record only synthetic data and avoid showing credentials. No demo video is included in this repository; capture and submission are manual steps.

## Optional local full-workflow example

This example confirms a sale on an isolated synthetic instance. The hosted submission rehearsal above stops before confirmation.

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

The canonical [Blueprint](render.yaml) defines the existing paid resources. The [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) reports documentation-only `main` commit `ff57975` live; application code is from PR #3 at `a3e3a40`. Automatic sync and service auto-deploy are disabled. The hosted catalogue was entered through the authenticated owner API. Use the generated Render credentials for hosted access. Read the [migration report](POSTGRESQL_MIGRATION_REPORT.md), [deployment checklist](docs/render-deployment-guide.md) and [restore procedure](docs/backup-restore.md) first. Historical local live calls verified English draft creation and Tamil speech output; Tamil mixed-language intent returned clarification. Hosted key presence does not establish provider availability or successful live voice use.

## Product clarification

The assistant matches spoken or typed product descriptions against catalogue names, SKUs, categories and aliases. Unmatched phrases appear in red. Ambiguous phrases show candidate buttons. Selecting a candidate adds that product to the cart for price and quantity review. Payment must be selected before review, and stock changes only after confirmation.
