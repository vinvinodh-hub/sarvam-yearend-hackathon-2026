# Shop Pilot AI — implementation plan
Reference: Shop-Pilot-AI-Architecture-and-Development-Guide.md and Shop Pilot AI app wireframes.png (Library text read; image pixels unavailable).
## Decisions
Single-shop modular monolith; all writes confirmed against server-side drafts. Money integer paise, quantities integer thousandths, immutable movement ledger. Node 22 native HTTP/SQLite, browser JS and CSS are a local-development adaptation: npm registry DNS failed, FastAPI and PostgreSQL are unavailable. Production gate: PostgreSQL migrations, managed authentication/security review, deployed HTTPS and verified Sarvam access. No credit, payments, messaging or offline sync.
## Phases & gates
1. Foundation: database schema, seeded catalogue, owner/staff sessions, project shell.
2. Sales: catalogue search, editable cart, price snapshot, confirmation, idempotency, receipt, stock ledger. Saaras and 105B adapter with validated intent and manual fallback.
3. Procurement: low stock and outstanding-aware reorder, draft/approve/mark ordered, partial receipt, inventory count adjustment.
4. Invoice: private upload, Document AI async status/results, human SKU and physical receipt review; Bulbul optional speech.
5. Verify: tests for atomicity, ownership, concurrency, duplicate keys, receiving. Browser/mobile checks, live provider smoke tests, production migration and deployment.
## Production blockers
No SARVAM_API_KEY supplied; outbound package access unavailable; no PostgreSQL or deployment destination. Never fabricate provider output or a public deployment. Synthetic data only.
