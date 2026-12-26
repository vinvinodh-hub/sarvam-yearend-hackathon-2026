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

## Phase 6 — Production architecture and deployment readiness

Tasks:

- Plan and execute migration to React/TypeScript, FastAPI and PostgreSQL when the environment supports it; preserve transaction and human-confirmation invariants.
- Implement schema migrations, tenant scoping, concurrency controls and production authentication.
- Establish managed credentials, production database, backups, HTTPS, monitoring and a deployment target.
- Run concurrency, browser, accessibility and performance verification against the candidate deployment.

Acceptance criteria:

- Atomic stock movement, idempotency, price revalidation, authorization and receipt integrity pass against PostgreSQL under concurrent requests.
- HTTPS deployment, backups/restore, role review and actual browser verification are complete.
- A deployed URL and live provider usage are reported only after direct verification.
