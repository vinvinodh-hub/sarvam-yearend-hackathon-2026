import { readFileSync, statSync } from "node:fs";
import { basename, extname } from "node:path";
import { randomUUID } from "node:crypto";
import { temporaryStore } from "../tests/temporary.mjs";
import { Store } from "../backend/domain.mjs";
import {
  interpret,
  speak,
  transcribe,
  extractInvoice,
  invoiceStatus,
} from "../backend/sarvam.mjs";
if (!process.env.SARVAM_API_KEY?.trim()) {
  console.error(
    "SARVAM_API_KEY is missing. Configure it in the local .env file. Never paste it into chat.",
  );
  process.exit(2);
}
const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(name);
  return i < 0 ? null : args[i + 1];
};
const audio = option("--audio"),
  invoice = option("--invoice");
const store = await temporaryStore();
let failed = false;
async function run(name, fn) {
  const t = Date.now();
  try {
    await fn();
    console.log("PASS " + name + " (" + (Date.now() - t) + " ms)");
  } catch (e) {
    failed = true;
    console.error("FAIL " + name + ": " + e.message);
  }
}
const validateSale = async (text) => {
  const result = await interpret(text, store, "smoke");
  if (result.intent !== "prepare_sale" || result.draft?.total !== 33000)
    throw Error(
      "Expected a reviewed ₹330 sale draft. Received " +
        result.intent +
        "; verify product descriptions and payment.",
    );
  if (
    (await store.product("LED-9W-A")).stock !== 8000 ||
    (await store.listSales()).length !== 0
  )
    throw Error("AI modified stock before human confirmation.");
};
function file(path, types, max) {
  const ext = extname(path).toLowerCase();
  if (!types[ext]) throw Error("Unsupported file type.");
  if (statSync(path).size > max) throw Error("File too large.");
  return [readFileSync(path), types[ext]];
}
try {
  await run("105B English intent and ₹330 draft", () =>
    validateSale(
      "Bill 2 pieces of 9W LED bulb and 5 metre of 1.5 sq.mm copper wire. Payment UPI.",
    ),
  );
  await run("105B Tamil code-mixed intent and ₹330 draft", () =>
    validateSale(
      "9W LED பல்பு இரண்டு பீஸ், 1.5 sq.mm copper wire ஐந்து மீட்டர் பில் போடு, UPI.",
    ),
  );
  await run("Bulbul Tamil speech", async () => {
    const res = await speak("நன்றி. கடைக்கு மீண்டும் வருக.", "ta-IN");
    if (!Array.isArray(res.audios) || !res.audios[0])
      throw Error("No audio returned.");
  });
  if (audio)
    await run("Saaras transcription", async () => {
      const [bytes, mime] = file(
        audio,
        {
          ".wav": "audio/wav",
          ".webm": "audio/webm",
          ".mp3": "audio/mpeg",
          ".m4a": "audio/mp4",
          ".ogg": "audio/ogg",
        },
        8 * 1024 * 1024,
      );
      const result = await transcribe(bytes, mime, "ta-IN");
      if (!result.transcript?.trim()) throw Error("Empty transcription.");
      console.log("Transcript returned; review locally for accuracy.");
    });
  else console.log("SKIP Saaras: supply --audio <authorized-synthetic-audio>");
  if (invoice)
    await run("Document AI extraction", async () => {
      const [bytes, mime] = file(
        invoice,
        {
          ".pdf": "application/pdf",
          ".png": "image/png",
          ".jpg": "image/jpeg",
          ".jpeg": "image/jpeg",
        },
        10 * 1024 * 1024,
      );
      const job = await extractInvoice(
        bytes,
        mime,
        basename(invoice),
        randomUUID(),
      );
      for (let i = 0; i < 18; i++) {
        const result = await invoiceStatus(job);
        if (result.status === "completed") {
          if (!result.result || !Array.isArray(result.result.items))
            throw Error("Unexpected invoice result schema.");
          return;
        }
        if (
          ["failed", "rejected", "partially_completed", "cancelled"].includes(
            result.status,
          )
        )
          throw Error("Extraction status: " + result.status);
        await new Promise((r) => setTimeout(r, 5000));
      }
      throw Error("Extraction did not complete in the test window.");
    });
  else
    console.log(
      "SKIP Document AI: supply --invoice <authorized-synthetic-invoice>",
    );
} finally {
  await store.close();
}
process.exitCode = failed ? 1 : 0;
