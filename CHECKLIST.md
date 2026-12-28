# Shop Pilot AI checklist

## Current feature work · 28 Dec 2026

Branch `feature/billing-mobile-voice-history` adds mobile bill ordering, active-bill voice edits, quantity controls, bill history, and sign-in/branding/build details. This work is local to the feature branch; it has not been merged, pushed, or deployed. The Phase 7 release status below is historical for this feature work. Voice/provider tests use mocked responses and an isolated synthetic PostgreSQL database. The existing Singapore pilot has not been changed by this branch.

Local verification on 28 Dec 2026: `npm run check` passed; `npm test` passed **21/21** tests on isolated synthetic PostgreSQL; `npm run test:browser` passed in Chrome with mocked assistant responses and synthetic PostgreSQL. Browser coverage includes mobile bill ordering, quantity controls, voice edits, unresolved-item recovery, bill history search/filter reset, sign-in visibility, branding, receipt numbering, and signed-out sales access. No live Sarvam calls or hosted sales were made for this branch. CI has not run for this branch.

Open limitations: bill history currently loads the latest 100 confirmed sales from the existing API; older bills require pagination. Drafts receive no bill number until confirmation. Live voice commands, hosted browser behavior, print, and live Sarvam are unverified for this branch. The earlier backup, provider and operations gates remain open.

Next: review this feature branch and run CI after publishing it. Merge and deployment require separate instructions. Add paginated bill history before relying on searches beyond the latest 100 bills.

# Phase 7 checklist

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
