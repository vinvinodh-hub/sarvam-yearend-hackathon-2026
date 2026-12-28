# Phase 7 current status

## Release status · 28 Dec 2026

The no-candidate clarification recovery commits `fd0f30c` and `3af04be` are pushed to `feature/phase-7-pilot-readiness`. GitHub Actions for `3af04be` [passed](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52285240385). Render reports `3af04be` live on the [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com). A read-only hosted Chrome check passed for the sign-in page, live and ready endpoints, and anonymous access restrictions. The served frontend contains the new catalogue search, quantity and Remove item controls. Hosted authenticated clarification was not exercised. The earlier Phase 7 core release was `9c34182`. Local mocked-provider and isolated PostgreSQL checks passed 20/20 and the browser recovery regression passed. No live Sarvam calls were made for this change. Invoice-inclusive recovery, managed backup retention, live Saaras and Document AI verification remain open.

Earlier checkpoints below describe the status when they were written.


## 28 Dec 2026 clarification recovery checkpoint

Render still reports Phase 7 core commit `9c34182` live. This no-candidate search, quantity and removal change is local to `feature/phase-7-pilot-readiness` and has not been deployed. The core browser and PostgreSQL results predate this change; this change has its own isolated browser and PostgreSQL verification. Provider tests remain mocked. Earlier approved live English intent and Tamil speech checks do not establish live Saaras or Document AI verification. Invoice-inclusive recovery and managed backup retention remain open.


The current work is on `feature/phase-7-pilot-readiness`, branched from `main` at `e2fb8a4`. Render reported the Singapore pilot live at `e2fb8a4` before this phase. Its product matching fix is deployed. Hosted AI configuration means a key is present; it does not verify each provider. Phase 7 has not been deployed. The free demo and static preview are retired from the active release path. The hosted synthetic checkout and redeployment persistence were verified in Phase 6. Full invoice-inclusive backup restoration and managed retention remain open. Live Saaras and Document AI remain open.

See [Phase 7 report](PHASE_7_REPORT.md) and [acceptance plan](docs/phase-7-acceptance.md).

## Historical checkpoints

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
