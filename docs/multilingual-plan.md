# Multilingual integration plan · 29 Dec 2026

Target codes are the shared Bulbul set. Provider documentation lists support for each code below; **app acceptance is separate** from documented model coverage. No new live provider calls are authorized.

| Language | Code | Saaras v4 REST | Bulbul v3 | 105B intent | Document AI Extract | Current app UI |
| --- | --- | --- | --- | --- | --- | --- |
| Bengali | bn-IN | Documented | Documented | Documented | Documented OCR | English fallback |
| English (India) | en-IN | Documented | Documented | Documented | Documented OCR | Existing English |
| Gujarati | gu-IN | Documented | Documented | Documented | Documented OCR | English fallback |
| Hindi | hi-IN | Documented | Documented | Documented | Documented OCR | English fallback |
| Kannada | kn-IN | Documented | Documented | Documented | Documented OCR | English fallback |
| Malayalam | ml-IN | Documented | Documented | Documented | Documented OCR | English fallback |
| Marathi | mr-IN | Documented | Documented | Documented | Documented OCR | English fallback |
| Odia | od-IN | Documented | Documented | Documented | Documented OCR | English fallback |
| Punjabi | pa-IN | Documented | Documented | Documented | Documented OCR | English fallback |
| Tamil | ta-IN | Documented | Documented | Documented | Documented OCR | Partial existing Tamil |
| Telugu | te-IN | Documented | Documented | Documented | Documented OCR | English fallback |

Sources: [Sarvam language matrix](https://docs.sarvam.ai/api/getting-started/supported-languages), [Saaras](https://docs.sarvam.ai/api/api-guides-tutorials/models/saaras), [Bulbul](https://docs.sarvam.ai/api/api-guides-tutorials/models/bulbul), [105B](https://docs.sarvam.ai/api/token-factory/models/sarvam-105b), [Document AI Extract](https://docs.sarvam.ai/doc-ai/extract/overview). Saaras REST limits clips to 30 seconds and supports code-mixed speech. Bulbul requires `language_code`; voices must match the configured model, and native script is recommended. 105B has no language-code field: prompt it with the selected language while retaining canonical SKU/payment/unit output. Document AI's optional `language` describes the invoice's language, which need not equal the user's UI choice; omitted language uses Indic OCR. Odia is `od-IN` for these endpoints, though some other Sarvam APIs use `or-IN`.

## Phases and test boundaries

1. Add one persisted, accessible selector and a shared allowlist of the 11 codes. Keep invalid stored values at English. Keep canonical catalogue, prices, quantities, invoices and receipts unchanged. Unknown translated UI strings fall back visibly to English.
2. Propagate the selected code to Saaras and Bulbul; instruct 105B to parse native-script/code-mixed commands and return canonical structured identifiers. Keep provider failures and ambiguous/unmatched products in the existing review flow. Do not infer a document's language from the UI selector.
3. Validate request construction with mocked providers and browser keyboard checks. Existing English/Tamil flows must pass. Native-script product aliases for the nine additional languages require reviewed catalogue data; invented aliases would create unsafe product matches.
4. Obtain reviewed translations for every login, billing, stock, order, receiving, history, error and receipt string; then run native-speaker review and approved live provider tests per language. Until those steps finish, the nine new choices are **partial**, not full whole-app localization, and Document AI language-specific quality is unverified.

No database migration is needed: the browser already stores its language choice locally. Staff and owner accounts do not have a server-side language preference.
