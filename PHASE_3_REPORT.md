# Phase 3 Report — Browser Workflow Verification and Bug Fixes

**Project:** Shop Pilot AI by ZVERZE SOLUTIONS
**Date:** 26 Dec 2026
**Outcome:** Core browser and automated workflows passed on synthetic data. One frontend defect was fixed. Print completion and microphone permission remain limited checks. Phase 4 was not started.

## Application availability

- The app at `http://127.0.0.1:9594/` was open in the in-app browser and rendered its sign-in screen. This is the user's app; no test writes were made against it.
- Browser workflows ran against a separate app process on `127.0.0.1:9595`, with a temporary `DATA_DIR` and `SARVAM_API_KEY` unset. This prevented use of the persistent shop database and prevented live provider calls.
- The isolated test server and the user's app remained available during verification. HTTP health/assets and actual browser rendering were checked separately.

## Browser verification evidence

Browser UI interactions, DOM snapshots, and responsive viewport measurements were collected through the in-app browser. Screenshots showed the dashboard, receipt, and mobile layout. All workflow data below belongs to the temporary synthetic test database.

| Scenario | Result | Evidence |
| --- | --- | --- |
| Owner sign-in, dashboard and navigation | Passed | Owner session rendered dashboard; navigation opened the tested screens. |
| Staff sign-in and role-sensitive controls | Passed | Staff role shown in header; inventory had no owner-only add-product or stock-adjustment controls. |
| Tamil/English toggle | Passed | Toggle changed dashboard/navigation language and back. |
| Product search and catalogue creation | Passed | Search returned catalogue products; synthetic metre product created and appeared in inventory. |
| Billing, fractional quantity, price review and human confirmation | Passed | 2 bulbs + 5 m wire showed database prices and ₹330 review; confirmation then created the sale. |
| Receipt generation and content | Passed | `SP-C6C1242A` displayed 2 × ₹120 bulbs and 5 × ₹18 wire, total ₹330 UPI. |
| Inventory deduction and history | Passed | Stock showed 6 bulbs and 95 m wire; history showed movements. |
| Stock adjustment | Passed | Synthetic cable adjusted from 10 m to 9.5 m after review/confirmation. |
| Low-stock suggestion and purchase order | Passed | Bright Electricals suggestion used; 20-bulb PO created, approved and marked ordered. |
| Partial and final receiving | Passed | Receive 5 left 15 outstanding and stock 11; final 15 closed the PO and stock became 26. |
| Duplicate invoice protection | Passed | Reusing invoice number showed duplicate warning and did not change stock. |
| Invoice upload/manual reconciliation | Passed | Synthetic PDFs entered `manual_review`; accepted quantities were reviewed and manually confirmed. No file was sent to Sarvam. |
| Saved invoice clearing | Passed after fix | Selecting an invoice, then the empty placeholder cleared invoice details and invoice number. |
| Desktop/tablet/mobile layout | Passed with limitation | Tested 1440×900, 768×1024 and 390×844 viewports; no document-level horizontal overflow. The mobile table scrolls within its own container. |
| Keyboard focus and activation | Passed | Visible focus outline observed; language toggle activated with keyboard. |
| Microphone fallback and permission | Partial | Manual-mode fallback message appeared; OS permission and recording were not exercised because AI was unconfigured. |
| Print/PDF receipt | Partial | Receipt and Print / PDF control rendered. Clicking entered native print flow, which blocked browser automation; completed printing is unverified. |

## Isolated synthetic workflow and integrity

- Initial stock was 8 × 9W LED bulbs and 100 m × 1.5 sq.mm copper wire.
- Confirmed sale: 2 bulbs + 5 m wire = ₹330. Result: 6 bulbs and 95 m wire.
- Created and approved a 20-bulb Bright Electricals PO. Receiving 5 gave 11 bulbs on hand and 15 outstanding.
- Duplicate invoice identity was blocked. Final receipt of 15 closed the PO, and bulb stock became 26.
- Receipt, PO state and inventory movements were visible through the UI; automated tests additionally reconcile ledger totals and retry behavior.
- Persistent `data/shop.db` was not used or modified for this workflow.

## Defects discovered and fixed

The Receiving page ignored an empty selection in the Saved invoices control. After selecting a saved invoice, choosing “Choose saved invoice” left the prior invoice active and prevented direct PO receiving without an invoice. The change handler now clears the selected invoice and supplier invoice number. The corrected behavior passed a browser retest.

## Automated test results

- `npm run check`: passed.
- `npm test`: 14 passed, 0 failed, 0 skipped.
- Coverage includes HTTP auth/role boundaries, billing and idempotency, exact money and fractional quantity, rollback/oversell protection, stale-price rejection, PO state/receiving, duplicate invoices, stock adjustment and mock Sarvam adapter contracts.
- Node emitted its experimental SQLite warning; tests passed.

## Files modified

- `frontend/app.js` — clear saved invoice state when selecting the placeholder.
- `DEVELOPMENT_STATUS.md` — current environment, verified implementation, defect and limits.
- `ROADMAP.md` — Phase 3 status and remaining checks.
- `README.md` — corrected current browser verification status and links.
- `docs/test-results.md` — browser and automated results.
- `PHASE_3_REPORT.md` — this report.

## Remaining limitations and Phase 4 readiness

- Completed browser print output was not verified because native print UI blocked automation. Microphone OS permission and live capture were not tested in manual mode.
- `SARVAM_API_KEY` presence was checked without reading or exposing its value. No live Sarvam request was made. Key presence is not provider connectivity.
- Phase 4 requires the user's approval before any billable live requests. Authorized synthetic audio and invoice samples are needed to test Saaras and Document AI.
- Automated tests and browser workflows preserve human confirmation, database-controlled prices, atomic stock movement, idempotency, authorization and stale-price checks.

**Phase 4 readiness:** Phase 3 is ready for review with the print and microphone limitations above. Phase 4 has not started; waiting for approval.
