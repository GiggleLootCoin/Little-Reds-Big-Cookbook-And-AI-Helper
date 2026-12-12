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

  browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    (window).__lrAudioStarts = 0;
    const prototype = window.AudioBufferSourceNode?.prototype;
    const originalStart = prototype?.start;
    if (prototype && originalStart) {
      prototype.start = function (...args) {
        (window).__lrAudioStarts += 1;
        return originalStart.apply(this, args);
      };
    }
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    // Chromium reports this optional API restriction from the Piper runtime even
    // when synthesis and audio playback succeed; it is not a page or audio failure.
    if (message.type() === 'error' && !/Permissions policy violation: compute-pressure is not allowed in this document/i.test(message.text())) {
      errors.push(message.text());
    }
  });

  const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  assert.ok(response?.ok(), 'The local production site did not return HTTP 200.');

  const guestButton = page.getByRole('button', { name: /continue as guest/i });
  await guestButton.waitFor({ state: 'visible', timeout: 15000 });
  await guestButton.click();
  await page.waitForFunction(() => {
    const app = document.querySelector('.app');
    const menu = document.querySelector('.lr-menu-trigger');
    return !!app && !!menu && !document.body.innerText.includes('CONTINUE AS GUEST');
  }, null, { timeout: 30000 });

  await page.getByRole('button', { name: /open cookbook menu/i }).click();
  const drawer = page.getByRole('dialog', { name: 'All cookbook buttons' });
  await drawer.waitFor({ state: 'visible', timeout: 5000 });
  await drawer.getByRole('button', { name: /Live Chat/i }).click();

  const voiceSelect = page.locator('#live-voice');
  await voiceSelect.waitFor({ state: 'visible', timeout: 15000 });
  const voiceOptions = await voiceSelect.locator('option').allTextContents();
  assert.equal(voiceOptions.length, 31, 'Live Chat should offer Cori offline plus all 30 Gemini voice presets.');

  const downloadButton = page.getByRole('button', { name: /DOWNLOAD OFFLINE VOICE/ });
  await downloadButton.waitFor({ state: 'visible', timeout: 30000 });
  await downloadButton.click();

  await page.waitForFunction(
    () => document.body.innerText.includes('Piper offline voice is ready on this device.'),
    null, { timeout: 240000 }
  );
  await page.getByRole('button', { name: 'OFFLINE VOICE READY' }).waitFor({ state: 'visible', timeout: 30000 });

  await page.getByRole('button', { name: 'TEST VOICE NOW' }).click();
  await page.waitForFunction(
    () => document.body.innerText.includes('Speaking with the offline Piper voice'),
    null, { timeout: 90000 }
  );
  await page.waitForFunction(
    () => document.body.innerText.includes('Spoken reply complete.'),
    null, { timeout: 90000 }
  );

  const offlinePreviewStarts = await page.evaluate(() => (window).__lrAudioStarts || 0);
  assert.ok(offlinePreviewStarts > 0, 'The browser never started an audio source for the Piper preview.');

  // Verify the optional cloud neural voice also produces playable audio in the browser.
  await voiceSelect.selectOption({ label: voiceOptions[1] });
  await page.getByRole('button', { name: 'TEST VOICE NOW' }).click();
  await page.waitForFunction(
    () => document.body.innerText.includes('Speaking with') && document.body.innerText.includes('Gemini neural voice'),
    null, { timeout: 120000 }
  );
  await page.waitForFunction(
    () => document.body.innerText.includes('Spoken reply complete.'),
    null, { timeout: 120000 }
  );
  const onlinePreviewStarts = await page.evaluate(() => (window).__lrAudioStarts || 0);
  assert.ok(onlinePreviewStarts > offlinePreviewStarts, 'The browser never started audio for the Gemini neural voice.');

  // Return to Cori and test the real AI-answer path, not only the preview button.
  await voiceSelect.selectOption({ label: voiceOptions[0] });
  await page.getByRole('button', { name: /OPEN FULL AI CHAT/i }).click();
  const chatInput = page.locator('input[placeholder="Ask anything…"]');
  await chatInput.waitFor({ state: 'visible', timeout: 15000 });
  const assistantCountBefore = await page.locator('.messages .msg.assistant').count();
  const audioStartsBeforeAnswer = await page.evaluate(() => (window).__lrAudioStarts || 0);
  await chatInput.fill('Reply with exactly one word: hello.');
  const chatForm = chatInput.locator('xpath=ancestor::form');
  await chatForm.locator('button.send').click();
  await page.waitForFunction((before) => {
    const messages = Array.from(document.querySelectorAll('.messages .msg.assistant'));
    return messages.length > before && messages[messages.length - 1].innerText.trim() !== 'Thinking…';
  }, assistantCountBefore, { timeout: 120000 });
  await page.waitForFunction(
    (before) => ((window).__lrAudioStarts || 0) > before,
    audioStartsBeforeAnswer, { timeout: 120000 }
  );
  const responseAudioStarts = await page.evaluate(() => (window).__lrAudioStarts || 0);
  assert.ok(responseAudioStarts > audioStartsBeforeAnswer, 'The actual AI answer did not start offline Piper speech playback.');
  assert.deepEqual(errors, [], 'The Live Chat voice flow raised browser errors.');
  console.log(JSON.stringify({
    productionBuild: 'local dist preview',
    offlineVoice: 'en_GB-cori-medium',
    availableVoices: voiceOptions.length,
    offlineModelDownloadedAndCached: true,
    offlinePreviewAudioStarted: true,
    onlineGeminiPreviewAudioStarted: true,
    realAiReplySpokenWithOfflineVoice: true,
    audioPlaybackStarted: responseAudioStarts > 0,
    audioSourceStarts: responseAudioStarts,
    browserErrors: errors
  }));
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
