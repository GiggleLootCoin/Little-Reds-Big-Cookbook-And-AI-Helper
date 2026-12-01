import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('every literal cookbook photo path is bundled by the prebuild downloader', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const downloader = await readFile(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  const bundled = new Set([...downloader.matchAll(/"(photo-[a-zA-Z0-9-]+)"/g)].map(match => match[1] + '.jpg'));
  const paths = [...new Set([...app.matchAll(/appImage\('([^']+)'\)/g)].map(match => match[1]))];
  assert.ok(paths.length > 0, 'expected cookbook image references');
  for (const path of paths) {
    assert.ok(path.startsWith('images/food/'), 'photo should use the bundled food directory: ' + path);
    assert.ok(bundled.has(path.split('/').pop()), 'photo is not downloaded during prebuild: ' + path);
  }
});
