import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('PWA cache updates do not clear caches belonging to other apps on the same origin', async () => {
  const worker = await readFile(new URL('../public/service-worker.js', import.meta.url), 'utf8');
  const sourceWorker = await readFile(new URL('../service-worker.js', import.meta.url), 'utf8');
  assert.equal(worker, sourceWorker, 'root and deployed service workers must stay identical');
  assert.match(worker, /const CACHE = 'little-red-cookbook-v\d+'/ , 'cache version must be explicitly versioned and may advance with releases');
  assert.ok(worker.includes('key.startsWith(CACHE_PREFIX) && key !== CACHE'));
  assert.ok(!worker.includes('filter(key => key !== CACHE'));
});

test('installable manifest uses the original cookbook cover with an Android-safe maskable icon', async () => {
  const manifest = JSON.parse(await readFile(new URL('../public/manifest.json', import.meta.url), 'utf8'));
  const sourceManifest = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
  assert.deepEqual(manifest, sourceManifest, 'source and deployed manifests must stay aligned');
  assert.equal(manifest.name, 'Little Red’s Big Cookbook And AI Helper');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some(icon => icon.src === './images/cookbook-cover-original.png' && icon.type === 'image/png' && icon.purpose === 'any'));
  assert.ok(manifest.icons.some(icon => icon.src === './images/cookbook-app-icon-maskable.svg' && icon.type === 'image/svg+xml' && icon.purpose === 'maskable'));
  assert.ok(manifest.icons.some(icon => icon.sizes === '1024x1024' && icon.src === './images/cookbook-cover-original.png'));
  assert.ok(manifest.icons.some(icon => icon.sizes === '512x512' && icon.src === './images/cookbook-app-icon-maskable.svg'));
  assert.equal(manifest.icons.length, 4);
  assert.ok(manifest.icons.some(icon => icon.src === './images/cookbook-app-icon-192.svg' && icon.sizes === '192x192' && icon.type === 'image/svg+xml' && icon.purpose === 'any'), 'Android must have a 192px cookbook-only icon');
  assert.ok(!manifest.icons.some(icon => /icon-192\\.png/.test(icon.src)), 'generic G icon must not be offered to Android');
  assert.ok(manifest.icons.some(icon => icon.src === './images/cookbook-app-icon.svg' && icon.sizes === '512x512' && icon.purpose === 'any'), 'Android must have a 512px standard app icon');
  const maskable = await readFile(new URL('../public/images/cookbook-app-icon-maskable.svg', import.meta.url), 'utf8');
  assert.ok(maskable.includes('./cookbook-cover-original.png'), 'maskable icon must use the latest locally bundled creator artwork');
  const cookbookCover = await readFile(new URL('../public/images/cookbook-cover-original.png', import.meta.url));
  const latestLogo = await readFile(new URL('../public/images/file_0000000007ac81fd9fc36bdc2d708095.png', import.meta.url));
  assert.ok(cookbookCover.length > 1000, 'the original cookbook cover artwork must be bundled');
  assert.ok(latestLogo.length > 1000000, 'the creator-uploaded high-resolution image asset must remain bundled in the public directory');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('rel="manifest"'));
  assert.ok(html.includes('rel="icon" type="image/png" href="./images/cookbook-cover-original.png"'));
  assert.ok(html.includes('rel="apple-touch-icon" href="./images/cookbook-cover-original.png'));
});

test('three primary actions and compact community counters appear above the homepage slideshow', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  const home = app.slice(app.indexOf('<main className="editorial-home">'));
  const actions = home.indexOf('className="home-quick-actions"');
  const counters = home.indexOf('<CommunityStatsStrip');
  const slideshow = home.indexOf('className="opening-slideshow"');
  assert.ok(actions >= 0 && counters > actions && slideshow > counters,
    'primary actions must come first, counters second, and the slideshow third');
  assert.ok(home.includes('YOUR KITCHEN'));
  assert.ok(home.includes('AI HELPER'));
  assert.ok(home.includes('LIVE CHAT'));
  assert.ok(css.includes('grid-template-columns:repeat(3,minmax(0,1fr)) !important'));
  assert.ok(css.includes('min-height:64px !important'));
  assert.ok(css.includes('.community-stats-wrap'));
});

test('fireside redesign keeps the original GIF behind transparent page shells and the uploaded cover in the masthead', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  const manifest = JSON.parse(await readFile(new URL('../public/manifest.json', import.meta.url), 'utf8'));
  assert.ok(app.includes("appImage('1796534781944.gif')"), 'use the creator-uploaded looping fireplace GIF');
  assert.ok(app.includes("appImage('images/cookbook-cover-original.png')"), 'use the creator-supplied artwork in the compact masthead');
  assert.ok(app.includes('alt="Little Red’s Big Cookbook — original cover artwork by LittleRedBigSmile"'), 'the compact masthead must display the creator branding over the supplied artwork');
  assert.ok(app.includes('className="winter-fireplace-gif"'), 'fireplace GIF must have its dedicated image class');
  assert.ok(css.includes('body>.winter-atmosphere .winter-fireplace-gif'), 'body-level GIF must be styled as the fixed background');
  assert.ok(css.includes('object-fit:contain!important'), 'the complete fireplace frame must fit inside the viewport without cropping');
  assert.ok(css.includes('background:rgba(15,9,13,.18)!important'), 'homepage must use a mostly transparent page layer');
  assert.ok(css.includes('color:#fff1e4!important'), 'page text must remain fully opaque and readable');
  assert.ok(css.includes('.cookbook-cover-masthead>img'), 'header cover must be fitted responsively');
  assert.ok(css.includes('.cookbook-cover-masthead>img'), 'the original cover must be fitted inside the masthead');
  assert.ok(css.includes('object-fit:contain!important'), 'the full foreground book cover must remain uncropped');
  assert.ok(css.includes('.seasonal-page-shortcut'), 'seasonal navigation styling must remain present');
  assert.ok(manifest.icons.some(icon => icon.src === './images/cookbook-cover-original.png'), 'uploaded logo must remain the app icon');
});
