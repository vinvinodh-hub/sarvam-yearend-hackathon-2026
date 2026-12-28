# Phase 7 current status

## Release status · 28 Dec 2026

The no-candidate clarification recovery commits `fd0f30c` and `3af04be` are pushed to `feature/phase-7-pilot-readiness`. GitHub Actions for `3af04be` [passed](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52285240385). Render reports `3af04be` live on the [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com). A read-only hosted Chrome check passed for the sign-in page, live and ready endpoints, and anonymous access restrictions. The served frontend contains the new catalogue search, quantity and Remove item controls. Hosted authenticated clarification was not exercised. The earlier Phase 7 core release was `9c34182`. Local mocked-provider and isolated PostgreSQL checks passed 20/20 and the browser recovery regression passed. No live Sarvam calls were made for this change. Invoice-inclusive recovery, managed backup retention, live Saaras and Document AI verification remain open.

Earlier checkpoints below describe the status when they were written.


## 28 Dec 2026 clarification recovery checkpoint

Render still reports Phase 7 core commit `9c34182` live. This no-candidate search, quantity and removal change is local to `feature/phase-7-pilot-readiness` and has not been deployed. The core browser and PostgreSQL results predate this change; this change has its own isolated browser and PostgreSQL verification. Provider tests remain mocked. Earlier approved live English intent and Tamil speech checks do not establish live Saaras or Document AI verification. Invoice-inclusive recovery and managed backup retention remain open.


The current work is on `feature/phase-7-pilot-readiness`, branched from `main` at `e2fb8a4`. Render reported the Singapore pilot live at `e2fb8a4` before this phase. Its product matching fix is deployed. Hosted AI configuration means a key is present; it does not verify each provider. Phase 7 has not been deployed. The free demo and static preview are retired from the active release path. The hosted synthetic checkout and redeployment persistence were verified in Phase 6. Full invoice-inclusive backup restoration and managed retention remain open. Live Saaras and Document AI remain open.

See [Phase 7 report](../PHASE_7_REPORT.md) and [acceptance plan](phase-7-acceptance.md).

## Historical checkpoints

# Render deployment gate

- [ ] Confirm workspace and inspect the existing services. Review repository branch, Blueprint sync settings and proposed diff. Preserve the demo and static site. The new names target separate resources. Never sync the replacement over existing resources without reviewing removals.
- [ ] Verify Docker Compose locally and GitHub Actions after an approved branch push. Run `render blueprints validate render.yaml` with a current CLI. Local JSON Schema validation alone cannot check capacity or account permissions.
- [ ] Obtain 6F and budget approval before provisioning. The proposed Singapore Docker service uses 0.5 CPU and 512 MB. PostgreSQL 17 uses 0.1 CPU, 256 MB and 1 GB storage. [Render pricing](https://render.com/pricing.md) on 27 Dec 2026 lists $7 + $6 + $0.30 monthly. Excludes workspace, overages, taxes, extra storage and Sarvam.
- [ ] Keep both resources in the same workspace, environment and region. Confirm internal connectionString injection, disabled external DB access, HTTPS origin, generated distinct passwords and secure access distribution. Review runtime database privileges and separate migration privileges before public traffic. Keep Sarvam credentials absent until separately approved.
- [ ] Confirm backup and restore procedures. Pre-deploy runs npm run db:migrate. Auto deploy is off. No automatic demo seed. Review any data transfer separately. A fresh database starts with an empty catalogue.
- [ ] Check /api/v1/live and /api/v1/ready over HTTPS. Verify staff restrictions, owner workflows, Tamil labels, synthetic checkout, receiving, private upload, restart and redeploy persistence. Monitor storage, connection errors and latency.
- [ ] On failure stop traffic. Roll back the image only to a schema-compatible PostgreSQL release. For incompatible changes restore a verified snapshot into a separate database and reconcile later transactions before switching. The original SQLite build cannot use PostgreSQL.

## Phase 7 release gates

Review runtime database grants separately from migration grants, test owner and staff authorization, rate limits, session expiry, CSRF origin checks and private invoice access. Log request IDs, provider status, latency and failures without speech content, invoice bytes, credentials or personal details. Verify manual billing after AI failures and quota responses. This remains a single-shop pilot with no tenant isolation. Retired free demo and static preview services are not part of the active release path. Phase 7 code is not yet deployed.

The no-candidate recovery change is not on Render. Before a future release, review the feature commit, run isolated CI, deploy through the existing pilot workflow, and verify the served browser bundle. No Render setting is changed by this checkpoint.
