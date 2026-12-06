import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('PWA cache updates do not clear caches belonging to other apps on the same origin', async () => {
  const worker = await readFile(new URL('../public/service-worker.js', import.meta.url), 'utf8');
  const sourceWorker = await readFile(new URL('../service-worker.js', import.meta.url), 'utf8');
  assert.equal(worker, sourceWorker, 'root and deployed service workers must stay identical');
  assert.ok(worker.includes("const CACHE = 'little-red-cookbook-v158'"));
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


