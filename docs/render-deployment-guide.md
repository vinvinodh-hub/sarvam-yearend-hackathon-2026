# Render deployment guide

## Current main pilot · 29 Dec 2026

PR #3 merged the billing, voice, history and login feature with `main` merge commit `a3e3a40a7340e6b332d03b5987938aa1a2073097`; push, PR and `main` CI passed. The existing Singapore pilot reported deploy `dep-dcpp1f2vcj2c73cbf4mg` for that exact commit **live**. Service branch remained `main`, auto-deploy stayed off, and no service, database or secret was replaced. Read-only hosted Chrome checks passed: live, ready, health and login returned 200; anonymous account, product and invoice requests returned 401; health reported version 0.1.0/build 36. At 360 px, the login footer links and password toggle worked without horizontal overflow. Authenticated billing/history, live Sarvam and backup/restore remain separate acceptance gates. This report-only follow-up does not change application code.

### Historical Phase 7 checkpoint · 28 Dec 2026

PR [#1](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/1) merged `feature/phase-7-pilot-readiness` into `main` with GitHub's merge-commit method. The merge commit is `5c9556fca6daf89f6519c8a3c16941a67d1589bc` and preserves all feature commits. Both workflow runs for PR head `584efeb` passed. The earlier recovery CI run for `3af04be` also passed. Render reported the exact merge commit **live** on the existing [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) on 28 Dec 2026. Read-only hosted Chrome checks returned HTTP 200 for live, ready and health, and HTTP 401 for anonymous account, product and invoice requests. The user reported an authenticated smoke test on the feature deployment in which catalogue search and selection and removing an unmatched item worked. Hosted authenticated clarification was not independently automated. Local mocked-provider tests passed 20/20 on isolated PostgreSQL and the browser regression passed. No live Sarvam calls were made for this fix. The `aiConfigured` indicator establishes key presence only. Live Saaras and Document AI verification, invoice-inclusive recovery, managed backup retention, least-privilege database access and monitoring remain open.

## Historical notes · dated checkpoints

# Render deployment gate

- [ ] Confirm workspace and inspect the existing services. Review repository branch, Blueprint sync settings and proposed diff. Preserve the demo and static site. The new names target separate resources. Never sync the replacement over existing resources without reviewing removals.
- [ ] Verify Docker Compose locally and GitHub Actions after an approved branch push. Run `render blueprints validate render.yaml` with a current CLI. Local JSON Schema validation alone cannot check capacity or account permissions.
- [ ] Obtain 6F and budget approval before provisioning. The proposed Singapore Docker service uses 0.5 CPU and 512 MB. PostgreSQL 17 uses 0.1 CPU, 256 MB and 1 GB storage. [Render pricing](https://render.com/pricing.md) on 27 Dec 2026 lists $7 + $6 + $0.30 monthly. Excludes workspace, overages, taxes, extra storage and Sarvam.
- [ ] Keep both resources in the same workspace, environment and region. Confirm internal connectionString injection, disabled external DB access, HTTPS origin, generated distinct passwords and secure access distribution. Review runtime database privileges and separate migration privileges before public traffic. Keep Sarvam credentials absent until separately approved.
- [ ] Confirm backup and restore procedures. Pre-deploy runs npm run db:migrate. Auto deploy is off. No automatic demo seed. Review any data transfer separately. A fresh database starts with an empty catalogue.
- [ ] Check /api/v1/live and /api/v1/ready over HTTPS. Verify staff restrictions, owner workflows, Tamil labels, synthetic checkout, receiving, private upload, restart and redeploy persistence. Monitor storage, connection errors and latency.
- [ ] On failure stop traffic. Roll back the image only to a schema-compatible PostgreSQL release. For incompatible changes restore a verified snapshot into a separate database and reconcile later transactions before switching. The original SQLite build cannot use PostgreSQL.

## Phase 7 release gates

Review runtime database grants separately from migration grants, test owner and staff authorization, rate limits, session expiry, CSRF origin checks and private invoice access. Log request IDs, provider status, latency and failures without speech content, invoice bytes, credentials or personal details. Verify manual billing after AI failures and quota responses. This remains a single-shop pilot with no tenant isolation. Retired free demo and static preview services are not part of the active release path. The Phase 7 feature branch was deployed and verified on the Singapore pilot on 28 Dec 2026.

Historical note: the no-candidate recovery change was deployed with the Phase 7 release on 28 Dec 2026. The current pilot commit and verification are stated above.
