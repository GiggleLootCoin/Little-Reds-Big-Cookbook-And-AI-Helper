import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('PWA cache updates do not clear caches belonging to other apps on the same origin', async () => {
  const worker = await readFile(new URL('../public/service-worker.js', import.meta.url), 'utf8');
  const sourceWorker = await readFile(new URL('../service-worker.js', import.meta.url), 'utf8');
  assert.equal(worker, sourceWorker, 'root and deployed service workers must stay identical');
  assert.match(worker, /const CACHE = 'little-red-cookbook-v\d+'/);
  assert.match(worker, /key\.startsWith\(CACHE_PREFIX\) && key !== CACHE/);
  assert.doesNotMatch(worker, /filter\(key => key !== CACHE\)/);
});

test('installable manifest provides standard app icons and a relative scope', async () => {
  const manifest = JSON.parse(await readFile(new URL('../public/manifest.json', import.meta.url), 'utf8'));
  const sourceManifest = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
  assert.deepEqual(manifest, sourceManifest, 'source and deployed manifests must stay aligned');
  assert.equal(manifest.name, 'Little Red’s Big Cookbook And AI Helper', 'installed app name must use the approved cookbook title');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.match(manifest.description, /built-in AI companion/i);
  assert.ok(manifest.icons.some(icon => icon.src === './icon-192.png' && icon.type === 'image/png' && icon.sizes === '192x192' && icon.purpose === 'any'));
  assert.ok(manifest.icons.some(icon => icon.src === './images/cookbook-app-icon.svg' && icon.type === 'image/svg+xml' && icon.sizes === 'any' && icon.purpose === 'any') && manifest.icons.some(icon => icon.src === './images/cookbook-app-icon-maskable.svg' && icon.type === 'image/svg+xml' && icon.sizes === 'any' && icon.purpose === 'maskable'));
  assert.ok(manifest.icons.length >= 3);
  const pngIcon = await readFile(new URL('../public/icon-192.png', import.meta.url));
  assert.ok(pngIcon.length > 1000, 'a real Android-compatible 192px PNG icon must be bundled');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('rel="manifest"'));
  assert.ok(html.includes('rel="apple-touch-icon" href="./icon-192.png"'));

});
