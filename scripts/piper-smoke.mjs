import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const url = 'http://127.0.0.1:4174/';
const server = spawn('npm', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', '4174', '--strictPort'], {
  stdio: 'ignore',
  env: { ...process.env, CI: 'true' }
});
let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      const response = await fetch(url);
      if (response.ok) { ready = true; break; }
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  assert.ok(ready, 'The local production preview did not become ready.');

  browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    // Headless Chromium has no physical speaker. Exercise the browser voice API
    // contract and completion callbacks without downloading a model or faking audio.
    (window).__spokenVoiceCalls = [];
    (window).__spokenVoiceCompleted = false;
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: class {
        constructor(text) { this.text = text; this.lang = ''; this.rate = 1; }
      }
    });
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        cancel() {},
        getVoices() { return []; },
        speak(utterance) {
          (window).__spokenVoiceCalls.push({ text: utterance.text, lang: utterance.lang });
          window.setTimeout(() => {
            utterance.onend?.();
            (window).__spokenVoiceCompleted = true;
          }, 40);
        }
      }
    });
    // Intercept only the TTS POST before the browser makes a cross-origin request.
    // This avoids CORS preflight timing and guarantees the fallback path is tested.
    (window).__mockedTtsRequests = 0;
    const originalFetch = window.fetch.bind(window);
    Object.defineProperty(window, 'fetch', {
      configurable: true,
      writable: true,
      value: async (input, init = {}) => {
        const requestUrl = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
        const method = String(init.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
        if (requestUrl.includes('/functions/v1/cookbook-ai') && method === 'POST') {
          const bodyText = typeof init.body === 'string' ? init.body : input instanceof Request ? await input.clone().text() : '';
          const body = bodyText ? JSON.parse(bodyText) : {};
          if (body?.route === '/api/tts') {
            (window).__mockedTtsRequests += 1;
            return new Response(JSON.stringify({ error: 'Simulated neural voice outage for fallback test.' }), {
              status: 503,
              headers: { 'Content-Type': 'application/json' }
            });
          }
        }
        return originalFetch(input, init);
      }
    });
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  assert.ok(response?.ok(), 'The local production site did not return HTTP 200.');

  await page.getByRole('button', { name: /continue as guest/i }).waitFor({ state: 'visible', timeout: 15000 });
  await page.getByRole('button', { name: /continue as guest/i }).click();
  await page.waitForFunction(() => !!document.querySelector('.app .lr-menu-trigger'), null, { timeout: 30000 });

  await page.getByRole('button', { name: /open cookbook menu/i }).click();
  const drawer = page.getByRole('dialog', { name: 'All cookbook buttons' });
  await drawer.waitFor({ state: 'visible', timeout: 5000 });
  await drawer.getByRole('button', { name: /Live Chat/i }).click();

  const voiceSelect = page.locator('#live-voice');
  await voiceSelect.waitFor({ state: 'visible', timeout: 15000 });
  const voiceOptions = await voiceSelect.locator('option').allTextContents();
  assert.equal(voiceOptions.length, 30, 'Live Chat should offer all 30 online Gemini neural voice presets.');
  assert.match(voiceOptions[0], /Aoede.*Original default voice/i, 'Aoede must be the first and original default preset.');
  assert.equal(await voiceSelect.locator('option[value="device:default"]').count(), 0,
    'Device voices must not be selectable as normal presets.');
  assert.equal(await page.getByRole('button', { name: /DOWNLOAD OFFLINE VOICE/i }).count(), 0,
    'Visitors must not be asked to download or install a voice.');

  await voiceSelect.selectOption('gemini:Aoede');
  await page.getByRole('button', { name: 'TEST VOICE NOW' }).click();
  try {
    await page.waitForFunction(() => {
      const state = window;
      return state.__spokenVoiceCalls?.length === 1 && state.__spokenVoiceCompleted === true;
    }, null, { timeout: 15000 });
  } catch (error) {
    const diagnostics = await page.evaluate(() => ({
      mockedTtsRequests: (window).__mockedTtsRequests || 0,
      spokenVoiceCalls: (window).__spokenVoiceCalls || [],
      spokenVoiceCompleted: (window).__spokenVoiceCompleted || false,
      statusText: document.body.innerText.slice(-800)
    }));
    console.error('Voice fallback diagnostics:', JSON.stringify(diagnostics), 'page errors:', errors);
    throw error;
  }
  const mockedTtsRequests = await page.evaluate(() => (window).__mockedTtsRequests || 0);
  assert.equal(mockedTtsRequests, 1, 'The online neural voice request was not intercepted for the fallback test.');
  const calls = await page.evaluate(() => (window).__spokenVoiceCalls || []);
  assert.equal(calls.length, 1, 'The built-in browser voice was not called.');
  assert.match(calls[0].text, /Hello! This is a preview/);
  assert.equal(calls[0].lang, 'en-GB', 'The built-in voice should receive the selected UK English language.');

  assert.deepEqual(errors, [], 'The Live Chat device voice flow raised browser errors.');
  console.log(JSON.stringify({
    productionBuild: 'local dist preview',
    voiceChoices: voiceOptions.length,
    builtInDeviceVoice: 'browser SpeechSynthesis API called',
    completionCallback: 'passed',
    voiceDownloadRequired: false,
    browserErrors: errors
  }));
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
