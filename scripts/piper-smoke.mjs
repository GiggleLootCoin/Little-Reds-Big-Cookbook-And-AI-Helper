import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const url = 'https://gigglelootcoin.github.io/Little-Reds-Big-Cookbook-And-AI-Helper/';
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });

  const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
  assert.ok(response?.ok(), 'Production site did not return HTTP 200.');
  await page.waitForTimeout(3500);
  await page.getByRole('button', { name: /Live Chat/ }).click();
  await page.getByRole('button', { name: /DOWNLOAD OFFLINE VOICE/ }).waitFor({ state: 'visible', timeout: 30000 });
  await page.getByRole('button', { name: /DOWNLOAD OFFLINE VOICE/ }).click();

  await page.waitForFunction(
    () => document.body.innerText.includes('Piper offline voice is ready on this device.'),
    null, { timeout: 240000 }
  );
  const readyButton = page.getByRole('button', { name: 'OFFLINE VOICE READY' });
  await readyButton.waitFor({ state: 'visible', timeout: 30000 });

  await page.getByRole('button', { name: 'TEST VOICE NOW' }).click();
  await page.waitForFunction(
    () => document.body.innerText.includes('Speaking with Piper offline voice'),
    null, { timeout: 90000 }
  );
  await page.waitForFunction(
    () => document.body.innerText.includes('Piper offline voice is ready on this device.'),
    { timeout: 90000 }
  );

  assert.deepEqual(errors, [], 'The Piper voice flow raised browser errors.');
  console.log(JSON.stringify({
    productionUrl: url,
    voiceModel: 'en_GB-cori-medium',
    modelDownloadedAndCached: true,
    speechSynthesisCompleted: true,
    browserErrors: errors
  }));
} finally {
  await browser.close();
}
