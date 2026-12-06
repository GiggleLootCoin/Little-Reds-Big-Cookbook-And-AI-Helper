import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('PWA cache updates do not clear caches belonging to other apps on the same origin', async () => {
  const worker = await readFile(new URL('../public/service-worker.js', import.meta.url), 'utf8');
  const sourceWorker = await readFile(new URL('../service-worker.js', import.meta.url), 'utf8');
  assert.equal(worker, sourceWorker, 'root and deployed service workers must stay identical');
  assert.ok(worker.includes("const CACHE = 'little-red-cookbook-v157'"));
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


test('fireside visual redesign uses the original looping fireplace and loads after legacy styles', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const entry = await readFile(new URL('../src/main.tsx', import.meta.url), 'utf8');
  const design = await readFile(new URL('../src/redesign.css', import.meta.url), 'utf8');
  assert.ok(app.includes("appImage('1796534781944.gif')"), 'the uploaded looping fireplace must be the backdrop asset');
  assert.ok(app.includes('winter-fireplace-gif'), 'the fireplace image must use its dedicated backdrop class');
  assert.ok(entry.includes("import './redesign.css'"), 'the redesign must load in the production entry point');
  assert.ok(entry.indexOf("import './redesign.css'") > entry.indexOf("import './index.css'"), 'the redesign must override legacy styles');
  assert.ok(design.includes('object-fit:cover!important'), 'the fireplace must cover the viewport');
  assert.ok(design.includes('grid-template-columns:1fr!important'), 'mobile recipe grids must collapse to one column');
  assert.ok(design.includes('cookbook-cover-masthead>img'), 'the supplied cover must be fitted in the masthead');
});
