# Hosted pilot acceptance · 27 December 2026

The [Singapore pilot](https://shop-pilot-ai-pg-fqjl.onrender.com) is a synthetic demonstration. It has 32 products and one approved UPI example. No payment was initiated. The anonymous Chrome checks and authenticated HTTP checks used different clients.

| Check | Result |
|---|---|
| Catalogue | The owner API accepted 32 synthetic products. Inventory, reorder suggestions and the Tamil bulb lookup passed. Decimal points in wire SKUs now pass API validation. |
| Roles | Owner and staff authentication succeeded. Staff attempts to create products and adjust inventory returned 403. Both sessions were logged out. |
| Confirmation | The saved draft matched the approved 2 bulbs at ₹120 each and 5 metres of wire at ₹18 per metre. The authenticated API confirmed exactly one ₹330 UPI receipt. |
| Stock | 6 bulbs and 95 metres remained. The dashboard report and one sale movement per SKU matched. |
| Recovery | The first scratch restore failed after the sale committed. The retry verified the existing receipt over HTTPS, exported again, and restored the business records to an isolated cluster. See [scope and exclusions](backup-restore.md). |
| Redeployment | Render reported live for 1aadb2a. A read-only startup check compared the original receipt fingerprint, saved response, sales count, stock, movements and ledger. All matched. |
| Browser | Hosted sign-in rendered. Live, ready and health returned 200. Anonymous account, catalogue and invoice requests returned 401. Local Chrome completed the retail checkout. |
| Regression | 19 PostgreSQL tests passed locally. The additional rehearsal uses an isolated pilot database and checks the same receipt twice. |

The rollout helpers were removed from the standard Docker image. The short-lived Singapore-only verification in 1aadb2a expires at 12:00 UTC on 27 December and was removed from the branch after verification. The existing demo, main and external database restrictions remain unchanged.

## Three approved live Sarvam calls

Local smoke testing used synthetic inputs and isolated PostgreSQL. The English 105B call prepared a ₹330 draft in 2,137 ms. The Tamil mixed-language command requested clarification. Bulbul returned Tamil audio in 675 ms. No further calls were made. An exact Tamil bulb alias was added and verified in catalogue lookup. The provider's reason for clarification is unknown. A live retest, Saaras, Document AI and hosted AI activation remain pending. The deployed service is in manual mode.

## Limits

This covers checkout and persistence. No hosted supplier order, receiving or invoice upload was performed. Managed backup retention and point-in-time recovery have not been demonstrated. The scratch export excluded authentication and invoice data and was discarded. Real-shop use requires a separate security, privacy and operational review.
