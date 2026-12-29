# Shop Pilot AI checklist

## Procurement confirmation gate · 29 Dec 2026

- [x] Clarify draft, owner approval, supplier ordering and reviewed receipt confirmation in the UI.
- [x] Require an ordered PO and valid accepted quantity for receipt review; add synthetic browser regression coverage.
- [x] Local `npm run check` passed.
- [x] Push CI `52579438165` and PR CI `52579443321` passed on `e14d7df`; local full suites remained blocked by embedded PostgreSQL shared-memory exhaustion.
- [x] Render reports feature deployment `dep-dcpvasks728c73dd4ebg` live on `e14d7df`; read-only health returned build 47.
- [x] PR #5 targets `main` and remains open and unmerged.
- [ ] Review PR, merge without squash, deploy merged `main` and verify hosted behavior.

### Historical feature deployment

The earlier manual feature deployment `dep-dcpv16eq1p3s73ccdjhg` ran `9e94d60` with build 36; Render now marks it deactivated. Build 47 was stamped in source commit `1e19646`.

## Multilingual work in progress · local feature branch

`feature/multilingual-app-support` adds an accessible persisted selector for the 11 documented shared Saaras/Bulbul/105B languages and propagates the chosen code to mocked Saaras, Bulbul and intent requests. The [capability matrix and phased plan](docs/multilingual-plan.md) separates provider documentation from app acceptance. Existing English and partial Tamil UI remain; the other nine UI languages currently fall back to English until reviewed translations and catalogue aliases are supplied. Spoken confirmation is unavailable for those nine until its text is translated. No live provider calls were made for this work; the later manual feature deployment is recorded above. The release status below remains historical for the deployed `main` build.

## Historical main release · earlier 29 Dec 2026

[PR #3](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/3) merged the application changes at `a3e3a40a7340e6b332d03b5987938aa1a2073097`. [PR #4](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/4) changed documentation only; its merge commit `ff57975d7161875302a6e9d3ef1393ba1a86f35b` was the verified release baseline before this documentation update. [GitHub Actions run 52505476189](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52505476189) succeeded on `ff57975`. The application source and version 0.1.0 / numeric build 36 remain from the PR #3 release.

Render's existing [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) tracks `main` with auto-deploy off. Render reported the latest deploy `dep-dcpp3r2vcj2c73cblhpg` **live** on `ff57975`. A read-only hosted Chrome check on 29 Dec 2026 returned 200 for live, ready, health and sign-in, and 401 for anonymous account, product and invoice requests. It did not authenticate, change stock, or call Sarvam. The earlier deploy `dep-dcpp1f2vcj2c73cbf4mg` of `a3e3a40` was also verified live on 29 Dec, but is historical.

The release covers mobile billing, voice item add/edit, minimum quantity 1, paginated bill-history search and the updated login. For the hackathon submission, authenticated hosted billing/history and live voice/provider behavior still need a manual demo check; no demo video was provided. Keep sale confirmation out of rehearsal. Live Saaras and Document AI validation remain unverified; invoice-inclusive restore and managed backup retention are separate later gates. No hosted sale or live Sarvam call was made for this release.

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
