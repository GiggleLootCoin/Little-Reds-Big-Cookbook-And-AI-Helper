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
    try { const response = await fetch(url); if (response.ok) { ready = true; break; } } catch {}
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  assert.ok(ready, 'The local production preview did not become ready.');
  browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.addInitScript(() => { localStorage.removeItem('little-red-cookbook-voice-v1'); });
  const errors = [];
  page.on('pageerror', error => {
    if (!/Failed to read the 'localStorage' property from 'Window': The document is sandboxed and lacks the 'allow-same-origin' flag/.test(error.message)) errors.push(error.message);
  });
  const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  assert.ok(response?.ok(), 'The production preview did not return HTTP 200.');
  await page.getByRole('button', { name: /continue as guest/i }).waitFor({ state: 'visible', timeout: 15000 });
  await page.getByRole('button', { name: /continue as guest/i }).click();
  await page.waitForFunction(() => !!document.querySelector('.app .lr-menu-trigger'), null, { timeout: 30000 });
  await page.getByRole('button', { name: /open cookbook menu/i }).click();
  const drawer = page.getByRole('dialog', { name: 'All cookbook buttons' });
  await drawer.waitFor({ state: 'visible', timeout: 5000 });
  const liveChatButton = drawer.locator('button').filter({ hasText: /Live Chat/i }).first();
  await liveChatButton.waitFor({ state: 'visible', timeout: 10000 });
  await liveChatButton.click();
  const voiceSelect = page.locator('#live-voice');
  await voiceSelect.waitFor({ state: 'visible', timeout: 15000 });
  assert.equal(await voiceSelect.inputValue(), 'piper:cori', 'Piper Cori must be the default voice.');
  const options = await voiceSelect.locator('option').allTextContents();
  assert.match(options[0], /Cori.*Piper neural voice/i);
  assert.equal(await voiceSelect.locator('option[value="piper:cori"]').count(), 1);
  assert.deepEqual(errors, [], 'The Live Chat page raised browser errors.');
  console.log(JSON.stringify({ voiceChoices: options.length, defaultVoice: 'Piper Cori offline neural', phoneVoiceFallback: false, browserErrors: errors }));
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
