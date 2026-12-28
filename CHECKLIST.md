# Phase 7 checklist

## Current release status · 28 Dec 2026

Phase 7 feature branch `feature/phase-7-pilot-readiness` is based on `main` at `e2fb8a4`. Its recovery commit `3af04be` passed [GitHub CI](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52285240385) and was verified live on the Singapore pilot. The user reports an authenticated smoke test in which catalogue search and selection and removing an unmatched item worked. This user test was not independently automated on the hosted service. Read-only hosted Chrome checks passed for sign-in, health, readiness and anonymous authorization. Local mocked-provider tests passed 20/20 against isolated PostgreSQL, and the browser regression passed. No live Sarvam calls were made for this fix. The hosted key-presence indicator does not verify provider behavior. Live Saaras and Document AI checks, invoice-inclusive recovery, managed backup retention, least-privilege runtime access, monitoring and security review remain open.

The feature PR will preserve commits with a GitHub merge commit. The resulting main SHA and redeployment are pending.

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
