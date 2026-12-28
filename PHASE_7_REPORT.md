# Phase 7 report

## Current release status · 28 Dec 2026

Phase 7 feature branch `feature/phase-7-pilot-readiness` is based on `main` at `e2fb8a4`. Its recovery commit `3af04be` passed [GitHub CI](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52285240385) and was verified live on the Singapore pilot. The user reports an authenticated smoke test in which catalogue search and selection and removing an unmatched item worked. This user test was not independently automated on the hosted service. Read-only hosted Chrome checks passed for sign-in, health, readiness and anonymous authorization. Local mocked-provider tests passed 20/20 against isolated PostgreSQL, and the browser regression passed. No live Sarvam calls were made for this fix. The hosted key-presence indicator does not verify provider behavior. Live Saaras and Document AI checks, invoice-inclusive recovery, managed backup retention, least-privilege runtime access, monitoring and security review remain open.

The feature PR will preserve commits with a GitHub merge commit. The resulting main SHA and redeployment are pending.

## Historical notes · dated checkpoints

## Cause and fix

The frontend replaced the entire cart when AI returned items, even if a bill was already open. Candidate selection overwrote quantities for repeated SKUs. Manual adds merged differently, and payment from an AI result could reset an earlier selection. The cart now merges valid quantities for all three entry paths, preserves resolved lines across clarifications, and requires a valid quantity, payment and resolved catalogue product before review. The server still owns draft pricing, stock checks, confirmation and idempotency.

## Verification

See [acceptance evidence](docs/phase-7-acceptance.md) and [test results](docs/test-results.md). Tests use a transient synthetic PostgreSQL database and mocked provider responses. No hosted data, live provider calls, Render changes or billable infrastructure were involved.

## Remaining risks

A resolved line in a newly opened cart is still subject to server-side stock and price checks when the user requests a draft, and again at confirmation. Live speech transcription quality and provider extraction are outside mocked tests. Full backup restoration including invoice bytes, managed retention, least-privilege runtime credentials and production monitoring remain open. This remains a single-shop pilot.

The required checks passed locally. `npm run check` completed without syntax errors. `npm test` passed 20/20. `npm run test:browser` completed the synthetic checkout and reported `Receipt and probes passed`.

## No-candidate recovery fix

The previous clarification view showed an unmatched phrase without a way to map or remove it when the resolver returned no options. The new view keeps the red escaped phrase, offers catalogue search over already-loaded names, SKUs, categories and aliases, requires an editable positive quantity, and provides Remove item. Other cart lines stay intact. A selected product contributes its catalogue SKU and price through the existing cart and server draft flow. Review remains blocked until all unresolved lines are mapped or removed.
