# Phase 7 report

## Release status · 28 Dec 2026

The no-candidate clarification recovery commits `fd0f30c` and `3af04be` are pushed to `feature/phase-7-pilot-readiness`. GitHub Actions for `3af04be` [passed](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52285240385). Render reports `3af04be` live on the [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com). A read-only hosted Chrome check passed for the sign-in page, live and ready endpoints, and anonymous access restrictions. The served frontend contains the new catalogue search, quantity and Remove item controls. Hosted authenticated clarification was not exercised. The earlier Phase 7 core release was `9c34182`. Local mocked-provider and isolated PostgreSQL checks passed 20/20 and the browser recovery regression passed. No live Sarvam calls were made for this change. Invoice-inclusive recovery, managed backup retention, live Saaras and Document AI verification remain open.

Earlier checkpoints below describe the status when they were written.


## 28 Dec 2026 clarification recovery checkpoint

Local verification for this change passed on 28 Dec 2026. `npm run check` passed, `npm test` passed 20/20, and `npm run test:browser` reported `Receipt and probes passed`. The browser test used mocked intent responses and isolated synthetic PostgreSQL. GitHub CI for this new commit has not run, and Render remains on `9c34182`.

Render still reports Phase 7 core commit `9c34182` live. This no-candidate search, quantity and removal change is local to `feature/phase-7-pilot-readiness` and has not been deployed. The core browser and PostgreSQL results predate this change; this change has its own isolated browser and PostgreSQL verification. Provider tests remain mocked. Earlier approved live English intent and Tamil speech checks do not establish live Saaras or Document AI verification. Invoice-inclusive recovery and managed backup retention remain open.


## Current checkpoint

Phase 7 work is on `feature/phase-7-pilot-readiness`, based on `main` commit `e2fb8a4`. The Singapore pilot was observed live at `e2fb8a4` before this work. Phase 7 has not been deployed. The existing `.vscode/` folder remains untracked and unchanged.

## Cause and fix

The frontend replaced the entire cart when AI returned items, even if a bill was already open. Candidate selection overwrote quantities for repeated SKUs. Manual adds merged differently, and payment from an AI result could reset an earlier selection. The cart now merges valid quantities for all three entry paths, preserves resolved lines across clarifications, and requires a valid quantity, payment and resolved catalogue product before review. The server still owns draft pricing, stock checks, confirmation and idempotency.

## Verification

See [acceptance evidence](docs/phase-7-acceptance.md) and [test results](docs/test-results.md). Tests use a transient synthetic PostgreSQL database and mocked provider responses. No hosted data, live provider calls, Render changes or billable infrastructure were involved.

## Remaining risks

A resolved line in a newly opened cart is still subject to server-side stock and price checks when the user requests a draft, and again at confirmation. Live speech transcription quality and provider extraction are outside mocked tests. Full backup restoration including invoice bytes, managed retention, least-privilege runtime credentials and production monitoring remain open. This remains a single-shop pilot.

The required checks passed locally. `npm run check` completed without syntax errors. `npm test` passed 20/20. `npm run test:browser` completed the synthetic checkout and reported `Receipt and probes passed`.

## No-candidate recovery fix

The previous clarification view showed an unmatched phrase without a way to map or remove it when the resolver returned no options. The new view keeps the red escaped phrase, offers catalogue search over already-loaded names, SKUs, categories and aliases, requires an editable positive quantity, and provides Remove item. Other cart lines stay intact. A selected product contributes its catalogue SKU and price through the existing cart and server draft flow. Review remains blocked until all unresolved lines are mapped or removed.
