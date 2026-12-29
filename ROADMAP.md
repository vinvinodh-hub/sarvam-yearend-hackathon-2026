# Shop Pilot AI roadmap

## Current main release · 29 Dec 2026

[PR #3](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/3) merged `feature/billing-mobile-voice-history` into `main` with a merge commit, preserving all feature commits. The application merge commit is `a3e3a40a7340e6b332d03b5987938aa1a2073097`. [Push CI 52504258720](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52504258720), [PR CI 52504323907](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52504323907), and [main CI 52504604990](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52504604990) all passed `npm run check`, `npm test` (23 isolated synthetic PostgreSQL tests), and `npm run test:browser` (mocked provider, Chrome). A fresh local test attempt was blocked by host shared-memory exhaustion during embedded PostgreSQL initialization; local syntax checking passed. This report-only follow-up does not change application code.

The existing [Singapore Render pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) reported deploy `dep-dcpp1f2vcj2c73cbf4mg` for the exact `main` merge commit **live** on 29 Dec 2026. The service remained in Singapore, tracked `main`, and had auto-deploy off. Read-only hosted Chrome checks passed: live, ready, health and sign-in returned 200; anonymous account, product and invoice requests returned 401; no page errors. Health reported version 0.1.0 and numeric build 36. At 360 px width, the login had no horizontal overflow; the footer links and accessible password toggle worked. These checks did not authenticate or exercise hosted billing, history, voice, stock changes or provider calls. The earlier feature deployment of `b6a7436` with build 35 is historical.

The release includes mobile billing, billing-page voice entry and bill edits, minimum quantity 1, server-paginated full-history bill search and the login update. Human confirmation, database prices and stock checks remain authoritative. Next gates: authenticated hosted acceptance of billing/history, live Saaras and Document AI validation with separate approval, invoice-inclusive restore, managed backup retention, runtime grants and monitoring. Item-name substring search scans stored sale lines server-side and may need an index at larger scale. No live Sarvam call or hosted sale was made for this release.

## Historical Phase 7 release status

### Verified release checkpoint · 28 Dec 2026

PR [#1](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/1) merged `feature/phase-7-pilot-readiness` into `main` with GitHub's merge-commit method. The merge commit is `5c9556fca6daf89f6519c8a3c16941a67d1589bc` and preserves all feature commits. Both workflow runs for PR head `584efeb` passed. The earlier recovery CI run for `3af04be` also passed. Render reported the exact merge commit **live** on the existing [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) on 28 Dec 2026. Read-only hosted Chrome checks returned HTTP 200 for live, ready and health, and HTTP 401 for anonymous account, product and invoice requests. The user reported an authenticated smoke test on the feature deployment in which catalogue search and selection and removing an unmatched item worked. Hosted authenticated clarification was not independently automated. Local mocked-provider tests passed 20/20 on isolated PostgreSQL and the browser regression passed. No live Sarvam calls were made for this fix. The `aiConfigured` indicator establishes key presence only. Live Saaras and Document AI verification, invoice-inclusive recovery, managed backup retention, least-privilege database access and monitoring remain open.

## Next steps

- [x] Phase 7 merged through PR #1 and deployed from `main`.
- [ ] Verify live Saaras and Document AI with approved synthetic fixtures.
- [ ] Demonstrate invoice-inclusive restore and confirm managed backup retention.
- [ ] Review runtime grants, authorization, monitoring and privacy-safe logging.

## Historical notes · dated checkpoints

# Shop Pilot AI Roadmap

This roadmap preserves the current local MVP while moving through the original implementation plan and the project instructions.

## Phase 2 — Environment Verification and Stabilization

**Status:** Verified and conditionally accepted. Server and asset HTTP checks passed; this was not browser verification.

Acceptance criteria:

- [x] Node/npm versions meet the project requirement.
- [x] `npm run check` and `npm test` pass.
- [x] Persistent SQLite integrity and foreign key checks pass without exposing private data.
- [x] Current commit and configured Git remote/tracking state recorded.
- [x] Server responds to localhost HTTP probes and remains available for manual browser testing.
- [ ] All screens and documented billing/procurement/receiving flows are exercised in a browser.
- [ ] Account-provided Sarvam key enables live Tamil/English intent and speech smoke tests; authorized synthetic audio/invoice enable Saaras and Document AI checks.

## Phase 3 — Browser workflow verification and bug fixes

**Status:** Core browser workflows and automated tests verified using an isolated synthetic database. Print completion and microphone permission remain unverified.

Tasks:

- [x] Verify API authentication and role boundaries, catalogue search/create, sale confirmation, receipt retrieval, stock movement, stale price conflict, PO lifecycle, partial/final receipt and duplicate invoice rejection against an isolated synthetic database.
- [x] Verify the documented ₹330 sale and resulting 6 bulbs/95 m stock; after 5-bulb receiving, verify 11 on hand and 15 outstanding.
- [x] Verify owner/staff sign-in, dashboard/navigation, Tamil/English toggle, billing, receipt rendering, inventory/history/adjustment, reorder suggestions, PO lifecycle, partial/final receipt and invoice review in a real browser.
- [x] Verify desktop, tablet and mobile layouts, keyboard use and manual-mode microphone fallback. Native print preview blocked automation; microphone permission was not requested in manual mode.
- [x] Fix saved-invoice selector defect: choosing its placeholder now clears selected invoice state and invoice number.
- [x] Run all existing automated tests plus the isolated synthetic workflow test (14 passed).

Acceptance criteria:

- API workflow checks complete against synthetic data with expected stock, PO and ledger results.
- Browser acceptance is substantially complete on an isolated test database; print completion and microphone permission remain limitations.
- Browser and API verification results are recorded in `docs/test-results.md` and `PHASE_3_REPORT.md`.

## Phase 4 — Live Sarvam verification

English intent and Bulbul Tamil speech passed locally. The Tamil mixed-language case requested clarification. Further billable calls and hosted enablement require separate approval.

Tasks:

- Configure an account-provided key only in local `.env`; verify real Tamil/English intent and Bulbul speech using `npm run smoke:ai`.
- With explicitly authorized synthetic samples, verify Saaras transcription and Document AI extraction/polling.
- Review output quality separately from transport success; record model, status, latency and manual fallback behavior without recording secrets or private inputs.

Acceptance criteria:

- Actual provider responses are verified for each supplied modality; no mock result is represented as live use.
- Tamil/English sale drafts are correct for the scripted cases and never alter inventory before human confirmation.
- Provider errors, quota behavior and fallback are documented.

## Phase 5 — Product and security hardening

Tasks:

- Complete Tamil operational localization and scripted code-mixed language evaluation.
- Complete audit/security review: authorization, CSRF, session handling, upload size/content validation, malware screening, retention/deletion, rate limiting and receipt integrity.
- Add operational procedures for monitoring, backup, restore and incident handling.

Acceptance criteria:

- Security review findings are resolved or explicitly accepted by the project owner.
- Backup restore is demonstrated; uploaded documents have an owner-approved retention policy.
- No secrets or private business data appear in source control, logs or test fixtures.

## Phase 6 — Persistent deployment

- [x] 6A–6C PostgreSQL schema, async application and synthetic importer
- [x] 6D Local regression, concurrency and Chrome workflows
- [x] 6E Prepare Docker, CI and canonical Blueprint
- [x] GitHub CI and Render deployment validation
- [ ] Verify Compose on a Docker host
- [x] 6F Deploy separate Singapore pilot and verify HTTPS
- [x] Verify owner and staff API access, hosted sale and synthetic business-data restore
- [ ] Verify managed backup retention, full restore and production privilege review

Keep the single-shop Node stack. Live Sarvam checks remain separately gated.
