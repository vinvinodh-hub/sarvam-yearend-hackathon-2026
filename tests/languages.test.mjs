import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as ai from '../backend/sarvam.mjs';

test('all documented shared languages propagate through mocked provider requests', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.SARVAM_API_KEY;
  process.env.SARVAM_API_KEY = 'synthetic-test-key';
  const seen = [];
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/speech-to-text')) {
      seen.push(['stt', options.body.get('language_code')]);
      return new Response(JSON.stringify({transcript:'synthetic command',language_code:options.body.get('language_code')}));
    }
    if (url.endsWith('/text-to-speech')) {
      const body = JSON.parse(options.body);
      seen.push(['tts', body.language_code, body.speaker]);
      return new Response(JSON.stringify({audios:['synthetic']}));
    }
    const body = JSON.parse(options.body);
    seen.push(['intent', body.messages[0].content]);
    return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({intent:'clarify',items:[]})}}]}));
  };
  try {
    for (const code of ai.languageCodes) {
      await ai.transcribe(Buffer.from('synthetic'), 'audio/webm', code);
      await ai.speak('Synthetic test', code);
      await ai.interpret('synthetic command', {}, 'owner', code);
      assert.ok(seen.some(x=>x[0]==='stt'&&x[1]===code));
      assert.ok(seen.some(x=>x[0]==='tts'&&x[1]===code&&x[2]));
      assert.ok(seen.some(x=>x[0]==='intent'&&x[1].includes(code)));
    }
    assert.equal(seen.length,33);
    await assert.rejects(ai.transcribe(Buffer.from('x'),'audio/webm','xx-XX'),e=>e.status===422);
    await assert.rejects(ai.speak('x','xx-XX'),e=>e.status===422);
    await assert.rejects(ai.interpret('x',{},'owner','xx-XX'),e=>e.status===422);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.SARVAM_API_KEY;
    else process.env.SARVAM_API_KEY = originalKey;
  }
});
