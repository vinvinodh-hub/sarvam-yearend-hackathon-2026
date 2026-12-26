# Verification checkpoint — 26 Dec 2026
## Automated
Node.js v22.16.0, npm 10.9.2; npm test: 13 passed, 0 failed; npm run check passed.
- Domain (10): synthetic catalogue, ₹330 sale, stock ledger, rollback/oversell, same-key retry/conflict, draft ownership, changed price, partial/full PO, reorder outstanding, duplicate invoice identity, stale adjustment, unit and ambiguous lookup, persistent sessions.
- HTTP handlers in-process (2): auth, owner/staff authorization, duplicate catalogue record, same-origin enforcement, sale retry and summary, missing provider key.
- Provider contract (1): mock fetch verifies Saaras multipart, Sarvam 105B structured result, Doc AI multipart + job polling, Bulbul JSON request. AI only creates a draft; stock unchanged until explicit confirmation.
## Phase 2 verification — 26 Dec 2026
- Existing `data/shop.db` was opened read-only: SQLite integrity check `ok`; zero foreign key violations. No database rows were read or exposed.
- Git `main` and local `origin/main` tracking ref are at `4a97480`; ahead/behind `0/0`. Remote URL is configured. No fetch/push was run; current remote synchronization is unverified. `.vscode/` is untracked.
- `.env` exists; only `SARVAM_API_KEY` presence was checked and it is absent. `npm run smoke:ai` exited with the documented missing-key message; no live request was made.
- `npm start` is running; localhost probes returned HTTP 200 for `/api/v1/health`, `/`, `/app.js` and `/styles.css`. Health reported demo mode with AI unconfigured. Browser visual rendering, screen workflows, microphone and responsive behavior remain unverified.
- See `DEVELOPMENT_STATUS.md` and `ROADMAP.md` for the full verified feature inventory and remaining gates.

## Not validated
- Actual Sarvam models/API and accuracy: no key available. Provider tests use mocks, not live usage.
- PostgreSQL/React/FastAPI migration, multi-shop, concurrent requests across processes, managed authentication, TLS deployment, Docker build: pending.
- Wireframe text read; pixel rendering failed; UI design uses text layout and guide.
## Next verification
Use personal Mac terminal to start app. Follow README demo, verify the ₹330 bill then PO receiving. Set key locally, record actual provider success/error/latency, test 30 Tamil/English utterances and 8 synthetic supplier invoices. Then deploy over HTTPS with PostgreSQL, secrets and backups; repeat concurrency and browser tests.
