# Shop Pilot AI checklist

## Current main release · 29 Dec 2026

[PR #3](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/3) merged `feature/billing-mobile-voice-history` into `main` with a merge commit, preserving all feature commits. The application merge commit is `a3e3a40a7340e6b332d03b5987938aa1a2073097`. [Push CI 52504258720](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52504258720), [PR CI 52504323907](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52504323907), and [main CI 52504604990](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52504604990) all passed `npm run check`, `npm test` (23 isolated synthetic PostgreSQL tests), and `npm run test:browser` (mocked provider, Chrome). A fresh local test attempt was blocked by host shared-memory exhaustion during embedded PostgreSQL initialization; local syntax checking passed. This report-only follow-up does not change application code.

The existing [Singapore Render pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) reported deploy `dep-dcpp1f2vcj2c73cbf4mg` for the exact `main` merge commit **live** on 29 Dec 2026. The service remained in Singapore, tracked `main`, and had auto-deploy off. Read-only hosted Chrome checks passed: live, ready, health and sign-in returned 200; anonymous account, product and invoice requests returned 401; no page errors. Health reported version 0.1.0 and numeric build 36. At 360 px width, the login had no horizontal overflow; the footer links and accessible password toggle worked. These checks did not authenticate or exercise hosted billing, history, voice, stock changes or provider calls. The earlier feature deployment of `b6a7436` with build 35 is historical.

The release includes mobile billing, billing-page voice entry and bill edits, minimum quantity 1, server-paginated full-history bill search and the login update. Human confirmation, database prices and stock checks remain authoritative. Next gates: authenticated hosted acceptance of billing/history, live Saaras and Document AI validation with separate approval, invoice-inclusive restore, managed backup retention, runtime grants and monitoring. Item-name substring search scans stored sale lines server-side and may need an index at larger scale. No live Sarvam call or hosted sale was made for this release.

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
