import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('PWA cache updates do not clear caches belonging to other apps on the same origin', async () => {
  const worker = await readFile(new URL('../public/service-worker.js', import.meta.url), 'utf8');
  assert.match(worker, /const CACHE = 'little-red-cookbook-v\d+'/);
  assert.match(worker, /key\.startsWith\(CACHE_PREFIX\) && key !== CACHE/);
  assert.doesNotMatch(worker, /filter\(key => key !== CACHE\)/);
});

test('installable manifest provides standard app icons and a relative scope', async () => {
  const manifest = JSON.parse(await readFile(new URL('../public/manifest.json', import.meta.url), 'utf8'));
  const sourceManifest = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
  assert.deepEqual(manifest, sourceManifest, 'source and deployed manifests must stay aligned');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.match(manifest.description, /built-in AI companion/i);
  assert.ok(manifest.icons.some(icon => icon.src === './icon-192.png' && icon.sizes === '192x192' && icon.type === 'image/png' && icon.purpose === 'any'));
  assert.ok(manifest.icons.some(icon => icon.src === './icon.svg' && icon.sizes === '512x512' && icon.type === 'image/svg+xml'));
  const icon = await readFile(new URL('../public/icon-192.png', import.meta.url));
  assert.equal(icon.readUInt32BE(0), 0x89504e47);
  assert.equal(icon.readUInt32BE(16), 192);
  assert.equal(icon.readUInt32BE(20), 192);
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('rel="icon" type="image/svg+xml" href="./icon.svg"'));
  assert.ok(html.includes('rel="apple-touch-icon" sizes="192x192" href="./icon-192.png"'));
});
