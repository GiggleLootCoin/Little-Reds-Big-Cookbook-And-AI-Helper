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


test('homepage uses the creator-supplied cookbook cover, never a food photo as the book cover', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const homeStart = app.indexOf('aria-label="The original Little Red’s Big Cookbook cover"');
  assert.ok(homeStart >= 0, 'homepage cover feature must be present');
  const homeSection = app.slice(homeStart, homeStart + 650);
  assert.match(homeSection, /images\/cookbook-cover-original\.png/, 'homepage must show the original cookbook cover artwork');
  assert.doesNotMatch(homeSection, /images\/food\//, 'homepage cover must not use a food photograph');
});

test('missing food photos are never replaced with generic illustrations or unrelated dishes', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /image\.hidden = true/, 'missing images should be hidden');
  assert.doesNotMatch(app, /FOOD_FALLBACK|data:image\/svg/, 'no generic illustrated food fallback may be used');
  assert.doesNotMatch(app, /image\.src = appImage\(localImage\)/, 'no unrelated dish may be substituted');
});

test('food photography build requests high-resolution, high-quality originals', async () => {
  const downloader = await readFile(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  assert.match(downloader, /w=3840&q=95/, 'food photographs must be requested at up to 3840px and quality 95');
  assert.match(downloader, /bytes\.length < 35000/, 'tiny or low-quality image responses must be rejected');
  assert.match(downloader, /Bundled \$\{completed\}\/\$\{photoIds\.length\}/, 'the build must report the complete image bundle');
});
