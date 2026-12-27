# PostgreSQL architecture

Node 22 serves the existing JS/CSS interface and v1 API. Database owns a pg pool with eight clients per process, a three-second connection timeout and a 15-second statement timeout. Use a direct internal PostgreSQL URL without query parameters. SIGTERM and SIGINT close the HTTP listener before draining the pool.

Database.tx checks out one client. AsyncLocalStorage routes every awaited domain query to that client through commit or rollback. Nested transactions are rejected. Never start detached work inside a transaction. SQL placeholders use ? for values only. Keep literal question marks and PostgreSQL JSON operators out of these parameterized statements.

At READ COMMITTED, confirmation serializes on an advisory lock for actor, type and idempotency key, then locks the owned draft. Receiving locks the PO before products. SKU locks follow database sort order. The service checks current prices, counts and outstanding amounts, writes the ledger, audit, response and document together and rolls back conflicts. Retry a lost response with the original key and draft. A conflict requires review.

Document upload commits metadata and private bytes together before calling Document AI. Other Sarvam calls run outside transactions. Interpretation may prepare a draft. Confirmation remains a separate authenticated action. The database stores the invoice originals, so database backups must include them. Monitor size and decide retention before real use.
