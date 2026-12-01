import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('every cookbook photo reference is bundled by the prebuild downloader', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const downloader = await readFile(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  const bundled = new Set([...downloader.matchAll(/"(photo-[a-zA-Z0-9-]+)"/g)].map(match => match[1] + '.jpg'));
  const photos = [...new Set([...app.matchAll(/images\/food\/(photo-[a-zA-Z0-9-]+\.jpg)/g)].map(match => match[1]))];
  assert.ok(photos.length > 0, 'expected cookbook photo references');
  for (const photo of photos) {
    assert.ok(bundled.has(photo), 'photo is not downloaded during prebuild: ' + photo);
  }
});
