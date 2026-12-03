import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('PWA cache updates do not clear caches belonging to other apps on the same origin', async () => {
  const worker = await readFile(new URL('../public/service-worker.js', import.meta.url), 'utf8');
  assert.match(worker, /const CACHE = 'little-red-cookbook-v\d+'/);
  assert.match(worker, /key\.startsWith\(CACHE_PREFIX\) && key !== CACHE/);
  assert.doesNotMatch(worker, /filter\(key => key !== CACHE\)/);
});

test('installable manifest uses the original cookbook cover and a relative scope', async () => {
  const manifest = JSON.parse(await readFile(new URL('../public/manifest.json', import.meta.url), 'utf8'));
  const sourceManifest = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
  assert.deepEqual(manifest, sourceManifest, 'source and deployed manifests must stay aligned');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.match(manifest.description, /built-in AI companion/i);
  assert.deepEqual(manifest.icons, [{
    src: './images/cookbook-cover-original.png',
    sizes: '1254x1254',
    type: 'image/png',
    purpose: 'any'
  }]);
  const cover = await readFile(new URL('../public/images/cookbook-cover-original.png', import.meta.url));
  assert.equal(cover.readUInt32BE(0), 0x89504e47);
  assert.equal(cover.readUInt32BE(16), 1254);
  assert.equal(cover.readUInt32BE(20), 1254);
  assert.equal(manifest.icons[0].sizes, `${cover.readUInt32BE(16)}x${cover.readUInt32BE(20)}`);
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('rel="icon" type="image/png" href="./images/cookbook-cover-original.png"'));
  assert.ok(html.includes('rel="apple-touch-icon" href="./images/cookbook-cover-original.png"'));
  assert.ok(!html.includes("cookbook-app-icon.jpg"));
});
