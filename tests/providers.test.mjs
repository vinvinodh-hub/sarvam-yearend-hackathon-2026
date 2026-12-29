import { test } from "node:test";
import assert from "node:assert/strict";
import { temporaryStore } from "../tests/temporary.mjs";

import * as ai from "../backend/sarvam.mjs";
test("Sarvam adapters construct real provider requests and enforce read/confirm separation (mock HTTP)", async () => {
  const previous = globalThis.fetch;
  process.env.SARVAM_API_KEY = "synthetic-test-key";
  const store = await temporaryStore();
  const calls = [];
  assert.equal((await store.resolve("9W LED பல்பு"))[0]?.sku, "LED-9W-A");
  const reply = (data) =>
    new Response(JSON.stringify(data), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  try {
    globalThis.fetch = async (url, opts) => {
      calls.push({ url, opts });
      assert.equal(opts.headers["api-subscription-key"], "synthetic-test-key");
      if (url.endsWith("/speech-to-text")) {
        assert.equal(opts.body.get("model"), "saaras:v4");
        assert.ok(opts.body.get("file") instanceof Blob);
        return reply({
          transcript: "two 9W LED bulbs",
          language_code: "en-IN",
        });
      }
      if (url.endsWith("/v2/chat/completions")) {
        const body = JSON.parse(opts.body);
        assert.equal(body.model, "sarvam-105b");
        return reply({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  intent: "prepare_sale",
                  items: [
                    { query: "9w led bulb", quantity: "2", unit: "piece" },
                  ],
                  payment_method: "upi",
                }),
              },
            },
          ],
        });
      }
      if (url.endsWith("/doc-ai/v1/job/extract")) {
        assert.equal(opts.body.get("file").name, "invoice.pdf");
        assert.ok(JSON.parse(opts.body.get("schema")).properties.items);
        return reply({ job_id: "synthetic-job" });
      }
      if (url.endsWith("/status")) return reply({ status: "completed" });
      if (url.endsWith("/results"))
        return reply({
          result: { invoice_number: "TEST-1", items: [] },
          annotations: { invoice_number: { confidence: 0.9 } },
        });
      if (url.endsWith("/text-to-speech")) {
        assert.equal(JSON.parse(opts.body).language_code, "ta-IN");
        return reply({ audios: ["test"] });
      }
      throw Error("Unexpected request");
    };
    assert.equal(
      (await ai.transcribe(Buffer.from("test"), "audio/webm", "en-IN"))
        .transcript,
      "two 9W LED bulbs",
    );
    const d = await ai.interpret("two 9W LED bulbs UPI", store, "owner");
    assert.deepEqual(d.items, [{sku:"LED-9W-A",quantity:"2",unit:"piece"}]);
    assert.equal((await store.product("LED-9W-A")).stock, 8000);
    assert.equal((await store.listSales()).length, 0);
    const job = await ai.extractInvoice(
      Buffer.from("%PDF-test"),
      "application/pdf",
      "invoice.pdf",
      "test-doc",
    );
    assert.equal(job, "synthetic-job");
    assert.equal((await ai.invoiceStatus(job)).result.invoice_number, "TEST-1");
    assert.deepEqual((await ai.speak("நன்றி", "ta-IN")).audios, ["test"]);
    assert.equal(calls.length, 6);
  } finally {
    globalThis.fetch = previous;
    delete process.env.SARVAM_API_KEY;
    await store.close();
  }
});
