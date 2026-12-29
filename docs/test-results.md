# Shop Pilot AI test results


## Current main release · 30 Dec 2026

PR #5 merged to `main` as `4912fb587d6d7944939a57cd1db4c5039b1f5851`. GitHub Actions passed on that merge commit (main push run [52583286834](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52583286834)). The latest PR-head push and PR runs [52582159929](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52582159929) and [52582171459](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52582171459) passed check, Node and browser suites with isolated synthetic PostgreSQL. Local PostgreSQL-backed suites remain blocked by embedded PostgreSQL shared-memory exhaustion; those local failures are not test passes.

Render reports deployment `dep-dcpvpc08v5cc73fddoug` live on the exact main merge commit. Version 0.1.0 / build 47. No hosted procurement transaction or live Sarvam model call was performed for this release. The multilingual unit tests use mocked provider responses.

## Historical main release · earlier 29 Dec 2026

[PR #3](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/3) merged the application changes at `a3e3a40a7340e6b332d03b5987938aa1a2073097`. [PR #4](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/4) changed documentation only; its merge commit `ff57975d7161875302a6e9d3ef1393ba1a86f35b` was the verified release baseline before this documentation update. [GitHub Actions run 52505476189](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52505476189) succeeded on `ff57975`. The application source and version 0.1.0 / numeric build 36 remain from the PR #3 release.

Render's existing [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) tracks `main` with auto-deploy off. Render reported the latest deploy `dep-dcpp3r2vcj2c73cblhpg` **live** on `ff57975`. A read-only hosted Chrome check on 29 Dec 2026 returned 200 for live, ready, health and sign-in, and 401 for anonymous account, product and invoice requests. It did not authenticate, change stock, or call Sarvam. The earlier deploy `dep-dcpp1f2vcj2c73cbf4mg` of `a3e3a40` was also verified live on 29 Dec, but is historical.

The release covers mobile billing, voice item add/edit, minimum quantity 1, paginated bill-history search and the updated login. For the hackathon submission, authenticated hosted billing/history and live voice/provider behavior still need a manual demo check; no demo video was provided. Keep sale confirmation out of rehearsal. Live Saaras and Document AI validation remain unverified; invoice-inclusive restore and managed backup retention are separate later gates. No hosted sale or live Sarvam call was made for this release.

Submission documentation check on 29 Dec 2026: `npm run check` and `git diff --check` passed. The local `npm test` run reported 1 pass and 21 failures because embedded PostgreSQL could not create shared-memory segments (`No space left on device`); `npm run test:browser` stopped at the same database initialization error. These failures occurred before application assertions in the affected tests. Earlier GitHub Actions success on `ff57975` is release evidence, not a test result for this documentation update.

## Historical Phase 7 release status

### Verified release checkpoint · 28 Dec 2026

PR [#1](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/1) merged `feature/phase-7-pilot-readiness` into `main` with GitHub's merge-commit method. The merge commit is `5c9556fca6daf89f6519c8a3c16941a67d1589bc` and preserves all feature commits. Both workflow runs for PR head `584efeb` passed. The earlier recovery CI run for `3af04be` also passed. Render reported the exact merge commit **live** on the existing [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) on 28 Dec 2026. Read-only hosted Chrome checks returned HTTP 200 for live, ready and health, and HTTP 401 for anonymous account, product and invoice requests. The user reported an authenticated smoke test on the feature deployment in which catalogue search and selection and removing an unmatched item worked. Hosted authenticated clarification was not independently automated. Local mocked-provider tests passed 20/20 on isolated PostgreSQL and the browser regression passed. No live Sarvam calls were made for this fix. The `aiConfigured` indicator establishes key presence only. Live Saaras and Document AI verification, invoice-inclusive recovery, managed backup retention, least-privilege database access and monitoring remain open.

## Historical notes · dated checkpoints

# Hosted pilot update · 27 December 2026

[Business acceptance evidence](pilot-acceptance.md) covers 32 products, one confirmed synthetic ₹330 sale, role restrictions, a reconciled scratch restore and persistence after redeployment. All 19 local PostgreSQL tests passed. English intent and Tamil speech passed live locally. Tamil intent returned clarification. Hosted AI remains off.

## Historical deployment notes

# Phase 6F · 27 December 2026 · Singapore

[GitHub Actions](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52090727299) passed on b3481cf. [Render sync](https://dashboard.render.com/blueprint/exs-dcodvhmc6qcc73ftj7t0/sync/exe-dcodvhmc6qcc73ftj8f0) created a separate Docker service and managed PostgreSQL 17 database. Render reported live after the migration step. Auto-sync and auto-deployment are off. Existing services and main were preserved.

Chrome verified the production sign-in form at [Shop Pilot AI](https://shop-pilot-ai-pg-fqjl.onrender.com). Run `node tests/deployed.mjs https://shop-pilot-ai-pg-fqjl.onrender.com` with local dev dependencies and Chrome. Live, ready and health returned 200. Anonymous auth/me, products and invoices returned 401. AI was disabled. The public database allowlist blocked direct SQL verification. Readiness exercised the products table through the service. No hosted shop data was seeded. Authenticated checkout, restart persistence and backup restoration remain pending.

## Earlier local checkpoint

# Local PostgreSQL acceptance · 27 December 2026

Node 22.16 syntax checks passed. Before migration 14/14 SQLite tests passed. After migration 18/18 tests passed on isolated PostgreSQL 17, including simultaneous sales and receiving, duplicate invoice rejection, stale drafts, unsafe integers, migration rollback and persistence after pool recreation. Chrome exercised login, Dashboard, Billing, Inventory, Orders, Receiving and a ₹330 receipt. Readiness failed as expected after disconnect while liveness stayed healthy.

Provider HTTP was mocked or disabled. No live provider, Compose, cloud, remote CI, disaster recovery, microphone or print verification. See [Phase 6 report](../POSTGRESQL_MIGRATION_REPORT.md).

---

Historical evidence follows.

# Verification checkpoint — 26 Dec 2026
## Automated
Node.js v22.16.0, npm 10.9.2; npm test: 13 passed, 0 failed; npm run check passed.
- Domain (10): synthetic catalogue, ₹330 sale, stock ledger, rollback/oversell, same-key retry/conflict, draft ownership, changed price, partial/full PO, reorder outstanding, duplicate invoice identity, stale adjustment, unit and ambiguous lookup, persistent sessions.
- HTTP handlers in-process (2): auth, owner/staff authorization, duplicate catalogue record, same-origin enforcement, sale retry and summary, missing provider key.
- Provider contract (1): mock fetch verifies Saaras multipart, Sarvam 105B structured result, Doc AI multipart + job polling, Bulbul JSON request. AI only creates a draft; stock unchanged until explicit confirmation.
## Phase 2 verification — 26 Dec 2026
- Existing `data/shop.db` was opened read-only: SQLite integrity check `ok`; zero foreign key violations. No database rows were read or exposed.
- GitHub remote is configured. Local Phase 2 commit `6ccddfe` is not verified on the remote: push was attempted but HTTPS authentication was unavailable. `.vscode/` is untracked and excluded.
- `.env` exists; only `SARVAM_API_KEY` presence was checked and it is absent. `npm run smoke:ai` exited with the documented missing-key message; no live request was made.
- At the Phase 2 checkpoint, a server was observed on `127.0.0.1:8080`; localhost HTTP probes returned 200 for the health endpoint and frontend assets. Health reported demo mode with AI unconfigured. These historical probes were HTTP checks, not browser verification.
- See `DEVELOPMENT_STATUS.md` and `ROADMAP.md` for the full verified feature inventory and remaining gates.

## Not validated
- Actual Sarvam models/API and accuracy: no key available. Provider tests use mocks, not live usage.
- PostgreSQL/React/FastAPI migration, multi-shop, concurrent requests across processes, managed authentication, TLS deployment, Docker build: pending.
- Wireframe text read; pixel rendering failed; UI design uses text layout and guide.
## Next verification
Use personal Mac terminal to start app. Follow README demo, verify the ₹330 bill then PO receiving. Set key locally, record actual provider success/error/latency, test 30 Tamil/English utterances and 8 synthetic supplier invoices. Then deploy over HTTPS with PostgreSQL, secrets and backups; repeat concurrency and browser tests.

## Phase 3 verification — 26 Dec 2026
- `npm run check`: passed. `npm test`: 14 passed, 0 failed, including `tests/workflow.test.mjs` against a temporary isolated SQLite database.
- The workflow test verifies owner/staff auth boundaries, product search/create, a fractional sale, the ₹330 two-product sale, pending-draft stock safety, receipt retrieval/idempotency, stale-price rejection, 20-bulb PO approval/ordering, low-stock suggestion, synthetic PDF manual-review fallback, 5-bulb partial receipt (stock 11, outstanding 15), duplicate invoice rejection, final 15-bulb receipt and stock ledger totals.
- Persistent `data/shop.db` was not used or changed by the new workflow test.
- Actual in-app browser interaction was available. Core workflows were tested against a distinct temporary SQLite instance at `127.0.0.1:9595`; the user's app at `127.0.0.1:9594` rendered its sign-in page and was not used for test writes.
- Browser checks passed for owner/staff login, role-sensitive inventory controls, dashboard/navigation, Tamil/English toggle, product search/catalogue creation, confirmed ₹330 sale, receipt rendering, inventory/history/adjustment, low-stock reorder, PO approval/order, partial/final receiving, synthetic invoice upload/manual reconciliation and duplicate-invoice protection.
- Responsive checks at desktop, tablet and mobile showed no document-level horizontal overflow; keyboard focus/activation passed. The microphone control displayed its manual-mode fallback. OS microphone permission was not tested because the isolated app ran without AI configured.
- Receipt Print / PDF control was visible and clicked, but native print flow blocked page automation; completed print output is unverified.
- Fixed a reproducible frontend defect: selecting “Choose saved invoice” now clears the selected invoice and invoice number. The fix was rechecked in the browser.
- `SARVAM_API_KEY` is present in `.env` (presence only checked); no live Sarvam request was made. The original Phase 3 process reported AI unconfigured; after restart on `9594`, health reports AI configured. See `PHASE_3_REPORT.md` for scenario-by-scenario status and remaining blockers.
- The isolated browser test server was started on `9595` with `SARVAM_API_KEY` unset to guarantee mocked/manual workflows and avoid external calls. No live provider call was made. The persistent shop database was not changed.

## Product matching and clarification · 27 December 2026

The catalogue resolver now compares normalized SKU, name, category and aliases. It accepts case, punctuation, whitespace, speech fillers and equivalent wattage forms such as `12W`, `12 W` and `12 watts`. Exact normalized matches take priority. Ambiguous matches return choices. Unknown phrases remain visible in red with accessible labels. Candidate selection fills the reviewable cart with database catalogue values. Unclear payment stays unselected.

Mocked Sarvam and isolated PostgreSQL tests covered the 12W transcript, exact SKU, Tamil alias, multiple products, unknown and ambiguous descriptions, missing quantity and payment, and unchanged stock before confirmation. Chrome checked red text, candidate controls, HTML escaping and the normal ₹330 confirmation workflow. `npm run check`, `npm test` and `npm run test:browser` passed. No live provider or hosted deployment was run. Quantity extraction still depends on the provider response. A provider response that incorrectly calls wattage a quantity requires user review.

## Phase 7 local verification

On the isolated synthetic PostgreSQL instance, `npm run check` passed and `npm test` passed 20 of 20. `npm run test:browser` passed with a multi-item mocked AI command, later manual add, a second AI command repeating a SKU, clarification with retained lines, candidate selection, HTML escaping, invalid quantity blocking, removal, payment changes, zero stock movement before confirmation and the existing ₹330 confirmation. No hosted or live provider test was run for Phase 7.
