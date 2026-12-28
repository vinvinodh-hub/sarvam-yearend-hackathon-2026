# Shop Pilot AI checklist

## Current feature work · 28 Dec 2026

`feature/billing-mobile-voice-history` is pushed to GitHub. Implementation commit `d34c02e8a17a8284c08eba6054c07f1538a91065` passed [CI run 52334350788](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52334350788) (`npm run check`, `npm test`, and `npm run test:browser`). Local verification also passed: syntax checks, 23/23 isolated synthetic PostgreSQL unit/API tests, and the Chrome browser regression with mocked provider responses and 105 synthetic history fixtures. The feature branch has **not** been merged into `main` or deployed to Render.

Historical failure: [CI run 52330789751](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52330789751) for `d806fe1` passed `npm run check` and `npm test` (21/21), then failed `npm run test:browser` because its build-label assertion expected `local development` while CI supplied `GITHUB_SHA`. The test now checks the build identifier supplied by its environment on both login and sidebar.

The earlier sub-one bill quantity and latest-100-only history limitations were fixed in `d34c02e`. Browser entry, steppers, mocked voice actions, sale draft validation and confirmation now require at least 1, with whole pieces and supported measured precision. The authenticated `/sales` endpoint searches stored receipt numbers and sale-line names across all confirmed bills, applies date/payment filters in PostgreSQL, and returns stable pages with totals. The browser requests one page at a time. Submitting a new search clears prior filters; next/previous controls navigate results. Existing human sale confirmation, database pricing, inventory checks and idempotency remain in place.

Live Sarvam calls and hosted feature testing have not been performed for this branch. Historical Phase 7 release evidence follows below. Remaining gates include live provider checks, invoice-inclusive recovery, managed backup retention, runtime security review and monitoring. Item-name substring search currently scans stored sale lines server-side; it may need a dedicated search index if history grows substantially.

## Historical Phase 7 checklist

### Verified release checkpoint · 28 Dec 2026

PR [#1](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/1) merged `feature/phase-7-pilot-readiness` into `main` with GitHub's merge-commit method. The merge commit is `5c9556fca6daf89f6519c8a3c16941a67d1589bc` and preserves all feature commits. Both workflow runs for PR head `584efeb` passed. The earlier recovery CI run for `3af04be` also passed. Render reported the exact merge commit **live** on the existing [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) on 28 Dec 2026. Read-only hosted Chrome checks returned HTTP 200 for live, ready and health, and HTTP 401 for anonymous account, product and invoice requests. The user reported an authenticated smoke test on the feature deployment in which catalogue search and selection and removing an unmatched item worked. Hosted authenticated clarification was not independently automated. Local mocked-provider tests passed 20/20 on isolated PostgreSQL and the browser regression passed. No live Sarvam calls were made for this fix. The `aiConfigured` indicator establishes key presence only. Live Saaras and Document AI verification, invoice-inclusive recovery, managed backup retention, least-privilege database access and monitoring remain open.

- [x] PR #1 merge commit and matching Render deployment verified.
- [ ] Invoice-inclusive recovery, managed retention and live provider gates.

## Historical notes · dated checkpoints

- [x] 7A Merge manual, typed AI and spoken AI cart additions
- [x] 7B Add isolated browser regression coverage
- [x] 7C Prepare live AI matrix without provider calls
- [x] 7D Document open backup, security and monitoring work
- [x] 7E Update status and reports
- [ ] Live provider validation requires separate approval
- [ ] Full invoice-inclusive recovery and managed retention verification

## Historical Phase 6 checklist

- [x] 6A Pool and versioned schema
- [x] 6B Domain and routes
- [x] 6C Import
- [x] 6D PostgreSQL tests
- [x] 6E Deployment preparation
- [x] 6F Singapore deployment, CI and public browser checks
- [x] Hosted authenticated checkout, redeployment persistence and isolated business-record restore
- [ ] Managed backup retention, full recovery and hosted AI activation
- [ ] Recheck Tamil intent and verify Saaras and Document AI after separate approval
