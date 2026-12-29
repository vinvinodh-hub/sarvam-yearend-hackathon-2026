# Shop Pilot AI development status

## Current feature work · 29 Dec 2026

`feature/multilingual-app-support` contains the procurement confirmation UI and browser regression coverage. Owner approval and ordered status remain distinct; invoice upload alone leaves stock unchanged; a selected ordered PO and accepted quantities are required before receipt review and explicit confirmation. [PR #5](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/5) targets `main` and remains open and unmerged. Push CI [52579438165](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52579438165) and PR CI [52579443321](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52579443321) passed on `e14d7df`. Local `npm run check` passed; local `npm test` reported 2 passed and 21 failed during embedded PostgreSQL shared-memory initialization, and `npm run test:browser` failed at the same startup step. Render reports `dep-dcpvasks728c73dd4ebg` live on feature commit `e14d7df`; read-only health returns build 47. PR review, merge and final merged-`main` deployment remain pending.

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

# Hosted pilot update · 27 December 2026

[Business acceptance evidence](docs/pilot-acceptance.md) covers 32 products, one confirmed synthetic ₹330 sale, role restrictions, a reconciled scratch restore and persistence after redeployment. All 19 local PostgreSQL tests passed. English intent and Tamil speech passed live locally. Tamil intent returned clarification. Hosted AI remains off.

## Historical deployment notes

# Phase 6F · 27 December 2026 · Singapore

[GitHub Actions](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52090727299) passed on b3481cf. [Render sync](https://dashboard.render.com/blueprint/exs-dcodvhmc6qcc73ftj7t0/sync/exe-dcodvhmc6qcc73ftj8f0) created a separate Docker service and managed PostgreSQL 17 database. Render reported live after the migration step. Auto-sync and auto-deployment are off. Existing services and main were preserved.

Chrome verified the production sign-in form at [Shop Pilot AI](https://shop-pilot-ai-pg-fqjl.onrender.com). Run `node tests/deployed.mjs https://shop-pilot-ai-pg-fqjl.onrender.com` with local dev dependencies and Chrome. Live, ready and health returned 200. Anonymous auth/me, products and invoices returned 401. AI was disabled. The public database allowlist blocked direct SQL verification. Readiness exercised the products table through the service. No hosted shop data was seeded. Authenticated checkout, restart persistence and backup restoration remain pending.

## Earlier local checkpoint

# Local PostgreSQL acceptance · 27 December 2026

Node 22.16 syntax checks passed. Before migration 14/14 SQLite tests passed. After migration 18/18 tests passed on isolated PostgreSQL 17, including simultaneous sales and receiving, duplicate invoice rejection, stale drafts, unsafe integers, migration rollback and persistence after pool recreation. Chrome exercised login, Dashboard, Billing, Inventory, Orders, Receiving and a ₹330 receipt. Readiness failed as expected after disconnect while liveness stayed healthy.

Provider HTTP was mocked or disabled. No live provider, Compose, cloud, remote CI, disaster recovery, microphone or print verification. See [Phase 6 report](POSTGRESQL_MIGRATION_REPORT.md).

---

Historical evidence follows.

# Development Status — Phase 3

**Project:** Shop Pilot AI by ZVERZE SOLUTIONS
**Verification date:** 26 Dec 2026
**Local branch:** `main` at `6ccddfe` before the current uncommitted Phase 3 edits

## Environment and availability

- Node.js `v22.16.0`, npm `10.9.2`; no third-party npm dependencies or lockfile.
- `npm run check` passes. `npm test` passes all 14 tests (0 failed).
- The persistent `data/shop.db` was not used for test writes. Browser workflows ran on a separate temporary SQLite instance at port 9595; automated workflow tests also use a temporary database.
- The user's app at `http://127.0.0.1:9594/` renders its sign-in screen in the in-app browser. Health and frontend asset HTTP checks had previously returned 200. The test instance at port 9595 was launched with `SARVAM_API_KEY` unset and displays Manual mode.
- `SARVAM_API_KEY` presence in `.env` was checked without reading or printing its value. No live or billable provider requests were made.
- GitHub remote is configured. The previously documented push authentication failure remains unresolved; no push was attempted during Phase 3.

## Implemented functionality observed and exercised

- Node HTTP API, browser JavaScript/CSS, SQLite persistence and seeded synthetic electrical catalogue.
- Owner/staff authentication, role-sensitive UI, sale review and confirmation, catalogue search/create, inventory/history/adjustment, low-stock reorder suggestions, purchase-order lifecycle, receiving, invoice review and receipt rendering.
- Browser checks exercised English/Tamil toggle, desktop/tablet/mobile layout, keyboard focus and activation, and manual-mode microphone error behavior.
- Tamil localization covers selected navigation/dashboard copy; operational UI remains partly English.

## Phase 3 browser and API workflow verification

The browser workflow used an isolated temporary shop database at `127.0.0.1:9595`; the persistent `data/shop.db` was left untouched. The documented synthetic scenario passed through the real UI:

- Owner and staff signed in. Staff inventory UI omitted owner-only add-product and stock-adjustment controls.
- Created a synthetic catalogue item; searched products; reviewed and confirmed a two-product UPI bill (2 bulbs + 5 m wire = ₹330).
- Receipt `SP-C6C1242A` displayed the expected products and amounts. Stock became 6 bulbs and 95 m wire.
- Inventory history and a fractional stock adjustment were visible and confirmed; low-stock reorder suggestion appeared.
- Created a 20-bulb Bright Electricals PO, approved it and marked it ordered. Receiving 5 bulbs left 15 outstanding and raised stock to 11.
- Duplicate invoice number was rejected without a second stock change. Receiving the final 15 closed the PO; stock became 26.
- Synthetic invoice PDFs uploaded into manual review without a Sarvam request. The saved-invoice selector was tested after a fix and now clears the invoice and invoice number when its placeholder is selected.
- Responsive checks at desktop, tablet and mobile sizes showed no document-level horizontal overflow; mobile tables used their own horizontal scroll container. Keyboard activation and visible focus styling passed.
- Microphone button showed the manual-mode fallback. No microphone permission prompt was exercised because AI was unconfigured in the isolated test instance.
- Receipt screen and Print / PDF control were rendered. Clicking the print control opened a native print flow that blocked CUA page automation; successful print output is not claimed.

Existing automated HTTP/domain tests additionally cover staff authorization denials, fractional quantity precision, stale-price conflicts, idempotency, rollback, duplicate invoice protection, PO status transitions and stock ledger integrity.

## Defect fixed

Selecting “Choose saved invoice” previously left the previously selected invoice in state. Updated the frontend change handler to clear invoice state and the supplier invoice number when the placeholder is selected. The behavior was reproduced and rechecked in the browser.

## Automated results

- `npm run check`: passed.
- `npm test`: 14 passed, 0 failed, 0 skipped. Node reports its expected experimental SQLite warning.
- The synthetic workflow confirms draft-before-confirmation, database-controlled pricing, atomic inventory movement, idempotency, authorization and stale-price validation.

## Remaining limitations and Phase 4 readiness

- Native print preview completion is unverified. Microphone OS permission/capture is unverified in manual mode.
- Live Sarvam verification has not started. `.env` key presence alone is not evidence of provider connectivity. The earlier request for approval before billable live calls remains in force; authorized synthetic audio/invoice samples are required for modality checks.
- React/TypeScript, FastAPI, PostgreSQL migration, multi-shop tenancy, managed authentication, and production security/operations remain future work.

Phase 3 browser and automated workflows are substantially verified; print completion and microphone permission remain limited checks. Phase 4 has not started and awaits approval.

## Matching correction · 27 December 2026

Product resolution now normalizes common wattage spellings and preserves unmatched phrases and candidate options. The UI highlights unresolved text in red and requires payment selection before review. Verification used mocked provider responses and isolated PostgreSQL. The feature branch has not been deployed for this correction.
