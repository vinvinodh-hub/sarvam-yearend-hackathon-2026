# Phase 7 current status

## Current release status · 28 Dec 2026

Phase 7 feature branch `feature/phase-7-pilot-readiness` is based on `main` at `e2fb8a4`. Its recovery commit `3af04be` passed [GitHub CI](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52285240385) and was verified live on the Singapore pilot. The user reports an authenticated smoke test in which catalogue search and selection and removing an unmatched item worked. This user test was not independently automated on the hosted service. Read-only hosted Chrome checks passed for sign-in, health, readiness and anonymous authorization. Local mocked-provider tests passed 20/20 against isolated PostgreSQL, and the browser regression passed. No live Sarvam calls were made for this fix. The hosted key-presence indicator does not verify provider behavior. Live Saaras and Document AI checks, invoice-inclusive recovery, managed backup retention, least-privilege runtime access, monitoring and security review remain open.

The feature PR will preserve commits with a GitHub merge commit. The resulting main SHA and redeployment are pending.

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

The no-candidate recovery change is not on Render. Before a future release, review the feature commit, run isolated CI, deploy through the existing pilot workflow, and verify the served browser bundle. No Render setting is changed by this checkpoint.
