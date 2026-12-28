# Phase 7 acceptance and live AI plan

## Release status · 28 Dec 2026

The no-candidate clarification recovery commits `fd0f30c` and `3af04be` are pushed to `feature/phase-7-pilot-readiness`. GitHub Actions for `3af04be` [passed](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026/actions/runs/52285240385). Render reports `3af04be` live on the [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com). A read-only hosted Chrome check passed for the sign-in page, live and ready endpoints, and anonymous access restrictions. The served frontend contains the new catalogue search, quantity and Remove item controls. Hosted authenticated clarification was not exercised. The earlier Phase 7 core release was `9c34182`. Local mocked-provider and isolated PostgreSQL checks passed 20/20 and the browser recovery regression passed. No live Sarvam calls were made for this change. Invoice-inclusive recovery, managed backup retention, live Saaras and Document AI verification remain open.

Earlier checkpoints below describe the status when they were written.


## 28 Dec 2026 clarification recovery checkpoint

Local verification for this change passed on 28 Dec 2026. `npm run check` passed, `npm test` passed 20/20, and `npm run test:browser` reported `Receipt and probes passed`. The browser test used mocked intent responses and isolated synthetic PostgreSQL. GitHub CI for this new commit has not run, and Render remains on `9c34182`.

Render still reports Phase 7 core commit `9c34182` live. This no-candidate search, quantity and removal change is local to `feature/phase-7-pilot-readiness` and has not been deployed. The core browser and PostgreSQL results predate this change; this change has its own isolated browser and PostgreSQL verification. Provider tests remain mocked. Earlier approved live English intent and Tamil speech checks do not establish live Saaras or Document AI verification. Invoice-inclusive recovery and managed backup retention remain open.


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
