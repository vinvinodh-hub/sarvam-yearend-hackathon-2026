# Phase 7 report

## Current checkpoint

Phase 7 work is on `feature/phase-7-pilot-readiness`, based on `main` commit `e2fb8a4`. The Singapore pilot was observed live at `e2fb8a4` before this work. Phase 7 has not been deployed. The existing `.vscode/` folder remains untracked and unchanged.

## Cause and fix

The frontend replaced the entire cart when AI returned items, even if a bill was already open. Candidate selection overwrote quantities for repeated SKUs. Manual adds merged differently, and payment from an AI result could reset an earlier selection. The cart now merges valid quantities for all three entry paths, preserves resolved lines across clarifications, and requires a valid quantity, payment and resolved catalogue product before review. The server still owns draft pricing, stock checks, confirmation and idempotency.

## Verification

See [acceptance evidence](docs/phase-7-acceptance.md) and [test results](docs/test-results.md). Tests use a transient synthetic PostgreSQL database and mocked provider responses. No hosted data, live provider calls, Render changes or billable infrastructure were involved.

## Remaining risks

A resolved line in a newly opened cart is still subject to server-side stock and price checks when the user requests a draft, and again at confirmation. Live speech transcription quality and provider extraction are outside mocked tests. Full backup restoration including invoice bytes, managed retention, least-privilege runtime credentials and production monitoring remain open. This remains a single-shop pilot.

The required checks passed locally. `npm run check` completed without syntax errors. `npm test` passed 20/20. `npm run test:browser` completed the synthetic checkout and reported `Receipt and probes passed`.
