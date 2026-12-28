# Phase 7 checklist

## Release status · 28 Dec 2026

The no-candidate clarification recovery commits `fd0f30c` and `3af04be` are pushed to `feature/phase-7-pilot-readiness`. GitHub Actions for `3af04be` [passed](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52285240385). Render reports `3af04be` live on the [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com). A read-only hosted Chrome check passed for the sign-in page, live and ready endpoints, and anonymous access restrictions. The served frontend contains the new catalogue search, quantity and Remove item controls. Hosted authenticated clarification was not exercised. The earlier Phase 7 core release was `9c34182`. Local mocked-provider and isolated PostgreSQL checks passed 20/20 and the browser recovery regression passed. No live Sarvam calls were made for this change. Invoice-inclusive recovery, managed backup retention, live Saaras and Document AI verification remain open.

Earlier checkpoints below describe the status when they were written.


## 28 Dec 2026 clarification recovery checkpoint

Render still reports Phase 7 core commit `9c34182` live. This no-candidate search, quantity and removal change is local to `feature/phase-7-pilot-readiness` and has not been deployed. The core browser and PostgreSQL results predate this change; this change has its own isolated browser and PostgreSQL verification. Provider tests remain mocked. Earlier approved live English intent and Tamil speech checks do not establish live Saaras or Document AI verification. Invoice-inclusive recovery and managed backup retention remain open.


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
