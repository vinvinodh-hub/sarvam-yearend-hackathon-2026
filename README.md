# Shop Pilot AI

**Speak. Sell. Simplify.** A voice and text assisted shop app for small electrical retailers.

| Release | Value |
| --- | --- |
| Version | 0.1.0 |
| Build | 47 |
| Hackathon | Sarvam Year-End Hackathon 2026 · Track 5 |
| Live demo | [Shop Pilot AI on Render](https://shop-pilot-ai-pg-fqjl.onrender.com) |
| Source | [GitHub repository](https://github.com/vinvinodh-hub/sarvam-yearend-hackathon-2026) |

## Project overview

Small electrical shops often manage bills, catalogue lookups, stock and supplier deliveries manually. Shop Pilot AI lets an owner or staff member speak or type a request, review the proposed products and quantities, and explicitly confirm the business action.

The project is a hackathon demo for a single synthetic shop catalogue. It demonstrates multilingual voice and intent requests, assisted billing, stock lookup, supplier purchase orders, and invoice-assisted receiving.

## Features

- Create and edit a bill with voice, text or manual catalogue selection.
- Review product matches, quantities and payment method before confirming a sale.
- Search stock and inspect low-stock/reorder suggestions.
- Create supplier purchase orders with owner approval and ordered status.
- Upload a supplier invoice for extraction and review; enter physically accepted quantities and confirm the receipt to update inventory.
- Use English and partial Tamil interface copy. Eleven languages can be selected for speech and intent requests; the other nine interface translations and product aliases are not yet complete.

## Architecture

The browser UI is served by the Node.js app and calls its same-origin API. PostgreSQL stores shop data. Sarvam services assist with speech, intent parsing, speech output and optional invoice extraction.

```mermaid
flowchart TD
  Browser["Browser UI<br/>HTML, CSS, JavaScript"] --> API["Node.js app<br/>UI and REST API"]
  API <--> DB["PostgreSQL<br/>catalogue, bills, orders, receipts"]
  API <--> AI["Sarvam APIs<br/>Saaras · 105B · Bulbul · Document AI"]
```

### Sarvam products

- **Saaras** transcribes voice commands.
- **Sarvam 105B** interprets typed or transcribed requests as structured intents. It does not set prices or confirm actions.
- **Bulbul** speaks app responses.
- **Document AI Extract** can extract supplier-invoice fields for review.

## Run locally

### Requirements

- Node.js 22.13 or newer
- PostgreSQL 17 or compatible PostgreSQL
- npm

### Start

1. Install dependencies:

   ```sh
   npm ci
   ```

2. Create a PostgreSQL database, copy the environment template, and set a working database connection and development passwords:

   ```sh
   createdb pilot
   cp .env.example .env
   ```

   Edit `.env` and set `DATABASE_URL` for your local PostgreSQL. Set `OWNER_PASSWORD` and `STAFF_PASSWORD` to separate development passwords.

3. Apply the schema, load the synthetic demo catalogue, and start the app:

   ```sh
   npm run db:migrate
   npm run db:seed
   npm start
   ```

4. Open [http://localhost:8080](http://localhost:8080) (or the `PORT` configured in `.env`) and sign in with the development credentials you set.

`npm run db:seed` is for a fresh development database. It refuses to seed a non-empty catalogue and is disabled in production.

## Enable real Sarvam AI

The app works with manual billing when no Sarvam key is configured. For live AI calls:

1. Create or use a Sarvam API key with access to the needed services.
2. Set `SARVAM_API_KEY` in the server environment (for local use, in the untracked `.env`; for Render, in the service's environment variables).
3. The defaults are `SARVAM_STT_MODEL=saaras:v4`, `SARVAM_LLM_MODEL=sarvam-105b`, and `SARVAM_TTS_MODEL=bulbul:v3`. Optional model variables can override these defaults.
4. Restart the local app or redeploy after changing Render environment variables.

Keep the key server-side. Never place it in frontend code, commit it, or include it in screenshots. Invoice extraction uses the configured Sarvam API key and Document AI Extract; verify invoice fields against the source before receiving goods. The app’s “AI configured” state only indicates that a key is present, not that a live model call has succeeded.

## Product clarification and confirmation

AI output is a suggestion for the user to review. The app resolves product text against its catalogue and requires explicit confirmation before recording a sale. If an item is unmatched or ambiguous, choose a catalogue candidate or correct the request; the model must not invent a SKU or price.

Purchase orders follow **draft → owner approval → ordered**. Receiving requires an ordered or partially received PO, physically accepted quantities, a review step and explicit confirmation. Uploading an invoice alone does not change inventory.

## Tests

Run the checks from the repository root:

```sh
npm run check
npm test
npm run test:browser
```

The GitHub Actions PostgreSQL acceptance workflow passed on the merged release. Local PostgreSQL tests can require shared-memory support from the host; a local embedded PostgreSQL startup failure is an environment limitation, not a passed test.

For an opt-in real-provider smoke check, configure `SARVAM_API_KEY` and review the script before running:

```sh
npm run smoke:ai
```

This can send a request to Sarvam and may consume API quota.

## Deployment

The existing Singapore Render web service builds from the repository’s `Dockerfile`. Render’s pre-deploy step applies database migrations; automatic deploy is disabled, so deploy the intended `main` commit manually after merging.

Verified release:

- Main merge commit: `4912fb587d6d7944939a57cd1db4c5039b1f5851`
- Render deployment: `dep-dcpvpc08v5cc73fddoug` — **live**
- The app uses Render’s `/api/v1/ready` health check.

To deploy future changes, merge them to `main`, select that commit in the existing Render service, then verify the deployment status and app health. See [docs/render-deployment-guide.md](docs/render-deployment-guide.md) for the deployment record and operational notes.

## Hackathon submission and demo

**Demo sequence**

1. Introduce the shop workflow and the problem of manual billing and stock tracking.
2. Select a language and demonstrate a short voice or typed request.
3. Show catalogue matching, edit a quantity or payment method, and review the bill before confirmation.
4. Demonstrate a purchase order moving through owner approval and ordered status.
5. Upload a synthetic supplier invoice, enter accepted quantities, and show that stock changes only after receipt confirmation.

Use synthetic demo data and avoid exposing API keys or real customer information. Do not imply that all 11 languages have translated interfaces or that every provider path has been validated live.

**Submission details**

- Project: Shop Pilot AI
- Event: Sarvam Year-End Hackathon 2026
- Track: 5
- Tagline: Speak. Sell. Simplify.
- Demo video: record and attach the required walkthrough in the hackathon submission portal.

## Documentation

- [Development status](DEVELOPMENT_STATUS.md)
- [Roadmap](ROADMAP.md)
- [Checklist](CHECKLIST.md)
- [Test results](docs/test-results.md)
- [Render deployment guide](docs/render-deployment-guide.md)
- [Multilingual plan](docs/multilingual-plan.md)
- [README before cleanup](README-before-cleanup-2026-12-30.md)
