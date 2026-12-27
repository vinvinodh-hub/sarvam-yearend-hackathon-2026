# Shop Pilot AI · Local acceptance · 27 December 2026

Branch feature/postgresql-migration started at ba8f550, matching remote HEAD at inspection. Deployment history from 9e1364b covered the initial Blueprint, static preview, interactive demo, multi-item commands, free full-stack demo and Sarvam settings. The canonical Blueprint now describes a separate persistent service. No push, cloud change or live provider call occurred.

## Implementation

- 6A added pg pooling, checked integers, a migration runner and [schema](docs/database-schema.md).
- 6B ported HTTP routes, business transactions, Sarvam queries and invoice persistence. [Locking and storage](docs/postgresql-architecture.md) explains ordering.
- 6C added a staging-only [read-only importer](docs/database-migration-guide.md). Credential and session transfer is excluded.
- 6D added PostgreSQL regression tests, Chrome checkout and GitHub Actions.
- 6E prepared Docker, Compose, startup validation, health checks and the [Render checklist](docs/render-deployment-guide.md).

## Evidence and limits

Node 22.16 passed syntax checks. The original 14 SQLite cases passed. Initial PostgreSQL execution exposed a reserved index name, corrected to sessions_by_user. All 18 PostgreSQL tests then passed. New cases exercise simultaneous buyers, same-key retries, expiration, rollback, immutable history, concurrent receiving, duplicate invoice identities, connectivity and synthetic conversion. Import testing rejected an inconsistent ledger, preserved source bytes, transferred a 12,000-paise sale and verified invoice bytes after reopening the pool. The synthetic fixture did not populate every table. No private source was opened.

Headless Chrome signed in, visited all five sections and confirmed two bulbs and five metres of wire for ₹330. The HTTP workflow covered purchasing and receiving. Closing the pool produced 503 readiness and 200 liveness. Missing DATABASE_URL blocked startup. Persistence evidence covers application reconnection, not a database host restart or Render redeploy.

Render JSON Schema structure passed locally. Docker, platform validation, remote CI, service inspection pending workspace confirmation, [restore drill](docs/backup-restore.md), production permissions, retention, accessibility and load testing remain open. Phase 4 has no recorded live verification. Sarvam 105B, Saaras v4, Bulbul v3 and Document AI use mocked provider tests. Phase 6F awaits explicit approval.
