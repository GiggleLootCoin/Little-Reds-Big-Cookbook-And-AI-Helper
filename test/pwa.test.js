import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('PWA cache updates do not clear caches belonging to other apps on the same origin', async () => {
  const worker = await readFile(new URL('../public/service-worker.js', import.meta.url), 'utf8');
  const sourceWorker = await readFile(new URL('../service-worker.js', import.meta.url), 'utf8');
  assert.equal(worker, sourceWorker, 'root and deployed service workers must stay identical');
  assert.ok(worker.includes("const CACHE = 'little-red-cookbook-v161'"));
  assert.ok(worker.includes('key.startsWith(CACHE_PREFIX) && key !== CACHE'));
  assert.ok(!worker.includes('filter(key => key !== CACHE'));
});

test('installable manifest uses the latest uploaded creator logo as its app icon', async () => {
  const manifest = JSON.parse(await readFile(new URL('../public/manifest.json', import.meta.url), 'utf8'));
  const sourceManifest = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
  assert.deepEqual(manifest, sourceManifest, 'source and deployed manifests must stay aligned');
  assert.equal(manifest.name, 'Little Red’s Big Cookbook And AI Helper');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some(icon => icon.src === './IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png' && icon.type === 'image/png' && icon.purpose === 'any'));
  assert.ok(manifest.icons.some(icon => icon.src === './images/cookbook-app-icon-maskable.svg' && icon.type === 'image/svg+xml' && icon.purpose === 'maskable'));
  assert.ok(manifest.icons.some(icon => icon.sizes === '192x192' && icon.src === './IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png'));
  assert.ok(manifest.icons.some(icon => icon.sizes === '512x512' && icon.src === './IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png'));
  assert.equal(manifest.icons.length, 4);
  const maskable = await readFile(new URL('../public/images/cookbook-app-icon-maskable.svg', import.meta.url), 'utf8');
  assert.ok(maskable.includes('../IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png'), 'maskable icon must use the latest locally bundled creator artwork');
  const cookbookCover = await readFile(new URL('../public/images/cookbook-cover-original.png', import.meta.url));
  const latestLogo = await readFile(new URL('../public/IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png', import.meta.url));
  assert.ok(cookbookCover.length > 1000, 'the original cookbook cover artwork must be bundled');
  assert.ok(latestLogo.length > 1000000, 'the latest creator-uploaded app logo must be bundled in the public directory');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('rel="manifest"'));
  assert.ok(html.includes('rel="icon" type="image/png" href="./IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png"'));
  assert.ok(html.includes('rel="apple-touch-icon" href="./IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png'));
});




test('fireside redesign keeps the original GIF behind transparent page shells and the uploaded cover in the masthead', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  const manifest = JSON.parse(await readFile(new URL('../public/manifest.json', import.meta.url), 'utf8'));
  assert.ok(app.includes("appImage('1796534781944.gif')"), 'use the creator-uploaded looping fireplace GIF');
  assert.ok(app.includes("appImage('images/cookbook-cover-original.png')"), 'use the supplied cookbook cover in the masthead');
  assert.ok(app.includes('className="cookbook-cover-masthead-backdrop"'), 'the masthead must have a matching full-width backdrop behind the intact cover');
  assert.ok(app.includes('className="winter-fireplace-gif"'), 'fireplace GIF must have its dedicated image class');
  assert.ok(css.includes('body>.winter-atmosphere .winter-fireplace-gif'), 'body-level GIF must be styled as the fixed background');
  assert.ok(css.includes('object-fit:cover!important'), 'fireplace must cover the viewport');
  assert.ok(css.includes('background:rgba(15,9,13,.18)!important'), 'homepage must use a mostly transparent page layer');
  assert.ok(css.includes('color:#fff1e4!important'), 'page text must remain fully opaque and readable');
  assert.ok(css.includes('.cookbook-cover-masthead>img'), 'header cover must be fitted responsively');
  assert.ok(css.includes('.cookbook-cover-masthead-backdrop img'), 'the matching background layer must fill the banner');
  assert.ok(css.includes('object-fit:contain!important'), 'the full foreground book cover must remain uncropped');
  assert.ok(css.includes('.seasonal-page-shortcut'), 'seasonal navigation styling must remain present');
  assert.ok(manifest.icons.some(icon => icon.src === './IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png'), 'uploaded logo must remain the app icon');
});

test('Laughs content excludes equipment and snacks the creator has explicitly ruled out', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const start = app.indexOf('const kitchenLaughs = {');
  const end = app.indexOf('const ideaCollections', start);
  assert.ok(start >= 0 && end > start, 'Laughs content block must exist');
  const laughs = app.slice(start, end).toLowerCase();
  assert.doesNotMatch(laughs, /microwave|crisps|air fryer|air-fryer/);
  assert.ok(laughs.includes('mate') && laughs.includes('right'), 'Laughs should use natural conversational phrasing');
});
