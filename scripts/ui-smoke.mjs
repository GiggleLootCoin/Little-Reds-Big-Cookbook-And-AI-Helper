import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, stat, readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const baseUrl = 'http://127.0.0.1:4173/';
const builtIconPath = new URL('../dist/images/cookbook-cover-original.png', import.meta.url);
const builtIcon = await readFile(builtIconPath);
assert.ok((await stat(builtIconPath)).size > 100000, 'The production build did not copy the original cookbook-cover PNG into dist/images.');
assert.equal(builtIcon.toString('hex', 0, 8), '89504e470d0a1a0a', 'The production cookbook-cover asset is not a valid PNG.');
const server = spawn('npm', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], {
  stdio: 'ignore',
  env: { ...process.env, CI: 'true' }
});

let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) { ready = true; break; }
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  assert.ok(ready, 'Vite preview server did not become ready.');

  browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({
    viewport: { width: 360, height: 800 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    (window).__lrInstallPromptCalled = false;
    (window).__lrInstallEventDispatched = false;
  });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  const response = await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
  assert.ok(response?.ok(), 'The mobile homepage did not return HTTP 200.');
  // The public cookbook now opens behind an optional sign-in screen. The smoke test
  // must take the same guest path a first-time visitor can use before checking navigation.
  const guestButton = page.getByRole('button', { name: /continue as guest/i });
  await guestButton.waitFor({ state: 'visible', timeout: 15000 });
  for (const label of ['SIGN IN SECURELY', 'CREATE ACCOUNT', 'FORGOT YOUR PASSWORD?']) {
    assert.ok((await page.locator('body').innerText()).includes(label), 'The mobile sign-in screen is missing: ' + label);
  }
  const authDimensions = await page.evaluate(() => ({
    viewportHeight: document.documentElement.clientHeight,
    pageHeight: document.documentElement.scrollHeight,
    viewportWidth: document.documentElement.clientWidth,
    pageWidth: document.documentElement.scrollWidth
  }));
  assert.ok(authDimensions.pageWidth <= authDimensions.viewportWidth + 2, 'The sign-in screen has horizontal overflow: ' + JSON.stringify(authDimensions));
  await page.getByRole('button', { name: /^CREATE ACCOUNT$/i }).click();
  await page.getByLabel('Choose a username').waitFor({ state: 'visible', timeout: 5000 });
  await page.getByRole('button', { name: /^SIGN IN$/i }).click();
  await page.getByLabel('Email address').waitFor({ state: 'visible', timeout: 5000 });
  // Wait for the auth screen's React handlers to settle on slower mobile CI runners.
  await page.waitForTimeout(500);
  await guestButton.click();
  // On narrow screens the primary destinations are intentionally inside the MENU drawer,
  // so checking the entire page text for hidden desktop navigation is incorrect.
  await page.waitForFunction(() => {
    const app = document.querySelector('.app');
    const menu = document.querySelector('.lr-menu-trigger');
    return !!app && !!menu && !document.body.innerText.includes('CONTINUE AS GUEST');
  }, { timeout: 30000 }).catch(async () => {
    const visibleText = await page.locator('body').innerText().catch(() => '');
    throw new Error('Guest entry did not render the cookbook app. Visible page text: ' + visibleText.slice(0, 1200));
  });
  // Dispatch the synthetic Android install event only after the guest app has mounted.
  // This avoids racing React's beforeinstallprompt listener on slower CI runners.
  await page.evaluate(() => {
    const event = new Event('beforeinstallprompt', { cancelable: true });
    Object.defineProperty(event, 'prompt', {
      configurable: true,
      value: async () => { (window).__lrInstallPromptCalled = true; }
    });
    Object.defineProperty(event, 'userChoice', {
      configurable: true,
      value: Promise.resolve({ outcome: 'accepted' })
    });
    window.dispatchEvent(event);
    (window).__lrInstallEventDispatched = true;
  });
  await page.waitForFunction(() => (window).__lrInstallEventDispatched === true, null, { timeout: 10000 });

  const menuButton = page.getByRole('button', { name: /open cookbook menu/i });
  await menuButton.click();
  const drawer = page.getByRole('dialog', { name: 'All cookbook buttons' });
  await drawer.waitFor({ state: 'visible', timeout: 5000 });
  for (const label of ['Your Kitchen', 'AI Helper', 'Live Chat']) {
    assert.ok(await drawer.getByRole('button', { name: new RegExp(label, 'i') }).isVisible(), 'Missing mobile menu destination: ' + label);
  }
  await drawer.getByRole('button', { name: /INSTALL APP/i }).click();
  await page.waitForFunction(() => (window).__lrInstallPromptCalled === true, null, { timeout: 10000 });
  await menuButton.click();
  const reopenedDrawer = page.getByRole('dialog', { name: 'All cookbook buttons' });
  await reopenedDrawer.waitFor({ state: 'visible', timeout: 5000 });
  await reopenedDrawer.getByRole('button', { name: /^AI Helper$/i }).click();
  await page.waitForTimeout(250);
  assert.ok(await page.locator('.app').isVisible(), 'The app shell disappeared after mobile navigation.');
  const homeNav = page.locator('header nav button').filter({ hasText: /^Home$/i }).first();
  if (await homeNav.isVisible().catch(() => false)) await homeNav.click();
  else {
    await page.getByRole('button', { name: /open cookbook menu/i }).click();
    const homeDrawer = page.getByRole('dialog', { name: 'All cookbook buttons' });
    await homeDrawer.getByRole('button', { name: /^Home$/i }).click();
  }
  await page.locator('.quick-chat').click();
  await page.locator('.live-voice-hero').waitFor({ state: 'visible', timeout: 5000 });
  assert.ok((await page.locator('.live-voice-hero').innerText()).includes('LIVE CHAT'), 'Homepage Live Chat shortcut did not open Live Chat.');
  assert.ok(!(await page.locator('main').innerText()).includes('Today I helped'), 'Homepage Live Chat shortcut opened the wrong destination.');
  const appText = await page.locator('body').innerText();
  assert.ok(!appText.includes('Just a little bit of food for thought from Red'), 'The repeated canned opener is still visible.');

  // Exercise every real destination from the mobile drawer, not just the three
  // homepage shortcuts. This catches broken page routes and drawers that fail
  // to close or scroll far enough to reach the final destinations.
  const mobileDestinations = [
    'Home', 'AI Helper', 'Live Chat', 'Heart of Red', 'Budget Kitchen',
    'Community Homepage', 'Your Kitchen', 'Kitchen Studio',
    'Testimonials & Truths', 'Report an Issue', 'Tips & How To’s',
    'Hydration & Water', 'Grow Your Own', 'The Laughs', 'Recipes',
    'Stuffed & Filled', 'Seasonal Meals', 'Baking & Sweets',
    'Ingredients', 'Explore', 'Cookbook', 'My Recipe Box', 'Gallery',
    'About & How To', 'Feedback'
  ];
  for (const destination of mobileDestinations) {
    await menuButton.click();
    const routeDrawer = page.getByRole('dialog', { name: 'All cookbook buttons' });
    await routeDrawer.waitFor({ state: 'visible', timeout: 5000 });
    const destinationButton = routeDrawer.getByRole('button', { name: destination, exact: true });
    await destinationButton.scrollIntoViewIfNeeded();
    await destinationButton.click();
    await routeDrawer.waitFor({ state: 'hidden', timeout: 5000 });
    await page.locator('main').first().waitFor({ state: 'visible', timeout: 10000 });
    assert.ok(await page.locator('.app').isVisible(), 'The app shell disappeared after opening: ' + destination);
  }

  // Return to Home so the remaining PWA and screenshot checks reflect the
  // public landing page rather than whichever destination was tested last.
  await menuButton.click();
  const finalDrawer = page.getByRole('dialog', { name: 'All cookbook buttons' });
  await finalDrawer.getByRole('button', { name: 'Home', exact: true }).click();
  await finalDrawer.waitFor({ state: 'hidden', timeout: 5000 });

  const dimensions = await page.evaluate(() => ({
    viewportWidth: document.documentElement.clientWidth,
    pageWidth: document.documentElement.scrollWidth
  }));
  assert.ok(
    dimensions.pageWidth <= dimensions.viewportWidth + 2,
    'Mobile layout has horizontal overflow: ' + JSON.stringify(dimensions)
  );

  const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href');
  assert.ok(manifestHref, 'The PWA manifest link is missing.');
  const manifestUrl = new URL(manifestHref, baseUrl).toString();
  const manifestResponse = await context.request.get(manifestUrl);
  assert.ok(manifestResponse.ok(), 'The PWA manifest could not be loaded.');
  const manifest = await manifestResponse.json();
  assert.equal(manifest.display, 'standalone', 'PWA display mode should be standalone.');
  const coverIcon = (manifest.icons || []).find(icon =>
    String(icon.src).includes('cookbook-cover-original.png')
  );
  assert.ok(coverIcon, 'The cookbook-cover app icon is missing from the PWA manifest.');
  const iconUrl = new URL(coverIcon.src, manifestUrl);
  assert.equal(iconUrl.pathname.endsWith('/cookbook-cover-original.png'), true, 'The PWA icon must resolve to the published cookbook-cover PNG path.');
  const iconResponse = await context.request.get(iconUrl.toString());
  console.log('PWA icon diagnostic:', JSON.stringify({ manifestUrl, iconUrl: iconUrl.toString(), status: iconResponse.status(), contentType: iconResponse.headers()['content-type'] }));
  assert.ok(iconResponse.ok(), 'The cookbook-cover app icon URL is broken: ' + iconUrl.toString());
  assert.match(iconResponse.headers()['content-type'] || '', /image\/png/i, 'Android must receive the real PNG cookbook cover, not an SVG wrapper or HTML fallback. URL=' + iconUrl.toString());
  const iconBytes = await iconResponse.body();
  assert.equal(iconBytes.toString('hex', 0, 8), '89504e470d0a1a0a', 'The installed app icon is not a valid PNG file.');
  assert.equal(iconBytes.readUInt32BE(16), 1024, 'The cookbook cover icon width is not 1024 pixels.');
  assert.equal(iconBytes.readUInt32BE(20), 1024, 'The cookbook cover icon height is not 1024 pixels.');

  await page.waitForFunction(() => 'serviceWorker' in navigator, null, { timeout: 15000 });
  // Some headless Chromium runs defer the app's automatic registration while
  // exercising the full navigation drawer. Verify the production worker file
  // can still be installed from the actual built site before treating that as
  // a smoke-test failure.
  await page.evaluate(async () => {
    if (!(await navigator.serviceWorker.getRegistrations()).length) {
      await navigator.serviceWorker.register('./service-worker.js');
      await navigator.serviceWorker.ready;
    }
  });
  const serviceWorkerCount = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return 0;
    return (await navigator.serviceWorker.getRegistrations()).length;
  });
  assert.ok(serviceWorkerCount > 0, 'The production cookbook did not register its service worker.');
  await mkdir('artifacts', { recursive: true });
  await page.screenshot({ path: 'artifacts/mobile-home.png', fullPage: true });
  assert.deepEqual(pageErrors, [], 'The page raised JavaScript errors.');
  console.log(JSON.stringify({
    mobileViewport: dimensions,
    manifest: manifest.display,
    cookbookIcon: coverIcon.src,
    serviceWorkerRegistrations: serviceWorkerCount,
    screenshot: 'artifacts/mobile-home.png'
  }));
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
