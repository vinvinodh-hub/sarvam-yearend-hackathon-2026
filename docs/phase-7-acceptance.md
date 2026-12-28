# Phase 7 acceptance and live AI plan

## Current status · 28 Dec 2026

PR [#1](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/pull/1) merged `feature/phase-7-pilot-readiness` into `main` with GitHub's merge-commit method. The merge commit is `5c9556fca6daf89f6519c8a3c16941a67d1589bc` and preserves all feature commits. Both workflow runs for PR head `584efeb` passed. The earlier recovery CI run for `3af04be` also passed. Render reported the exact merge commit **live** on the existing [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) on 28 Dec 2026. Read-only hosted Chrome checks returned HTTP 200 for live, ready and health, and HTTP 401 for anonymous account, product and invoice requests. The user reported an authenticated smoke test on the feature deployment in which catalogue search and selection and removing an unmatched item worked. Hosted authenticated clarification was not independently automated. Local mocked-provider tests passed 20/20 on isolated PostgreSQL and the browser regression passed. No live Sarvam calls were made for this fix. The `aiConfigured` indicator establishes key presence only. Live Saaras and Document AI verification, invoice-inclusive recovery, managed backup retention, least-privilege database access and monitoring remain open.

## Historical notes · dated checkpoints

## Isolated acceptance

The cart merges manual, typed AI and spoken AI results through the same `assist` path. Repeated SKUs add their quantities. An unresolved phrase stays visible while resolved items remain in the cart. Every line shows catalogue name, unit, quantity, unit price and total. The bill cannot be reviewed until payment and every quantity are valid and all phrases are resolved. The existing server draft, price revalidation, confirmation and idempotency rules remain authoritative.

Automated tests use mocked Sarvam responses and isolated synthetic PostgreSQL. The browser test covers multi-item AI responses, subsequent catalogue adds, repeated SKUs, candidate selection, red escaped unmatched text, quantity edits, removals, payment choice and normal confirmation. No live provider or hosted database was used for Phase 7.

## Live AI test matrix

Each row is a separate future approval. Run against synthetic inputs and an isolated database. Never confirm a draft during provider testing. Record model, HTTP status, latency, normalized intent and clarification outcome without logging credentials or private content.

| Test | Synthetic input fixture | Expected result | Maximum provider calls |
|---|---|---|---:|
| English intent | `Bill two 9W LED bulbs and five metres of 1.5 wire, UPI` | Two correct catalogue lines, ₹330, no stock change | 1 chat |
| Tamil intent | `9 வாட்ஸ் பல்பு இரண்டு பீஸ், UPI` | One 9W bulb line with quantity 2 or explicit clarification | 1 chat |
| Code-mixed intent | `12 watts, uh, one LED bulb, UPI payment` | 12W bulb quantity 1, catalogue price, no stock change | 1 chat |
| Saaras Tamil | Authorized synthetic Tamil WAV with one known product | Transcript retains product attribute and quantity separately | 1 transcription |
| Saaras English | Authorized synthetic English WAV with the code-mixed example | Transcript retains 12 watts and one bulb | 1 transcription |
| Bulbul Tamil | Synthetic Tamil thank-you sentence | Nonempty playable audio and correct language | 1 synthesis |
| Bulbul English | Synthetic English thank-you sentence | Nonempty playable audio and correct language | 1 synthesis |
| Document AI | Authorized synthetic supplier PDF with known SKU, quantity and invoice number | Structured fields and job completion, no stock change | 1 extraction plus at most 18 status polls |

The earlier local live check passed English intent and Tamil Bulbul speech. Tamil intent requested clarification. Saaras and Document AI remain unverified live. The hosted `aiConfigured` indicator reports only key presence.

## No-candidate recovery acceptance

The isolated browser fixture exercises no-result search, corrected quantity before mapping, a searched catalogue match, escaped HTML-like text, preservation of other lines, removal of an unmatched line, and review gating. It checks stock before ordinary confirmation. The catalogue is already loaded by the signed-in app, so search makes no provider call.
