import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('PWA cache updates do not clear caches belonging to other apps on the same origin', async () => {
  const worker = await readFile(new URL('../public/service-worker.js', import.meta.url), 'utf8');
  assert.match(worker, /const CACHE = 'little-red-cookbook-v\d+'/);
  assert.match(worker, /key\.startsWith\(CACHE_PREFIX\) && key !== CACHE/);
  assert.doesNotMatch(worker, /filter\(key => key !== CACHE\)/);
});

test('installable manifest describes the built-in AI honestly and uses a relative scope', async () => {
  const manifest = JSON.parse(await readFile(new URL('../public/manifest.json', import.meta.url), 'utf8'));
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.match(manifest.description, /built-in AI companion/i);
  assert.ok(manifest.icons.some(icon => icon.src === './images/cookbook-cover-original.png' && icon.type === 'image/png' && icon.sizes === 'any'));
  const cover = await readFile(new URL('../public/images/cookbook-cover-original.png', import.meta.url));
  assert.equal(cover.readUInt32BE(0), 0x89504e47);
  assert.equal(cover.readUInt32BE(16), 1536);
  assert.equal(cover.readUInt32BE(20), 1536);
  const icon = await readFile(new URL('../public/icon.svg', import.meta.url), 'utf8');
  assert.match(icon, /<svg[\s>]/);
  assert.match(icon, /<path/);
});
