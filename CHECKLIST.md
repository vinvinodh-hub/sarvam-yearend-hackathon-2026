# Shop Pilot AI checklist

## Current release preparation · 29 Dec 2026

`feature/billing-mobile-voice-history` contains mobile billing, billing-page voice entry and bill edits, minimum bill quantity 1, server-paginated full-history search, and the login-screen update. Feature commit `b6a7436da77152a294cbc4c25cd53be5925b9210` passed [GitHub Actions run 52497830768](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52497830768). Local checks passed: `npm run check`, `npm test` (23/23 on isolated synthetic PostgreSQL), and `npm run test:browser` (Chrome with mocked provider responses). The login displays numeric build 35 in that feature deployment.

Render reported `b6a7436` **live** on the existing [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) on 29 Dec 2026. Read-only HTTPS checks returned 200 for live, ready and health; health reported version 0.1.0/build 35. Anonymous account, product and invoice requests returned 401. This was not an authenticated hosted UI test. No hosted sale or live Sarvam call was made for this release. The feature remains unmerged while the PR and `main` deployment are prepared; do not treat the earlier Phase 7 `main` deployment as the current pilot commit.

The older [CI failure 52330789751](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52330789751) on `d806fe1` was caused by a build-label assertion; it is historical and superseded by the successful CI run above. The bill quantity and latest-100-only history limitations were fixed in `d34c02e`. Bill history now searches stored receipt numbers and sale-line names across all confirmed bills, applies date/payment filters in PostgreSQL, and returns stable pages. New searches clear prior filters. Human sale confirmation, database pricing, stock checks and idempotency remain in place.

Open gates: authenticated hosted feature acceptance, live Saaras and Document AI validation with separate approval, invoice-inclusive recovery, managed backup retention, runtime grants and monitoring. Item-name substring search scans stored sale lines server-side and may need a dedicated search index at larger scale.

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
