import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('every cookbook photo reference is bundled by the prebuild downloader', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const downloader = await readFile(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  const ingredientPhotos = new Set([...downloader.matchAll(/"(photo-[a-zA-Z0-9-]+)"/g)].map(match => match[1] + '.webp'));
  const curatedPhotos = new Set([...downloader.matchAll(/file: '([^']+)'/g)].map(match => match[1]));
  const photos = [...new Set([...app.matchAll(/images\/food\/([^'"\s]+\.(?:webp|jpg))/g)].map(match => match[1]))];
  assert.ok(photos.length > 0, 'expected cookbook photo references');
  for (const photo of photos) {
    if (photo.startsWith('photo-')) assert.ok(ingredientPhotos.has(photo), 'ingredient photo is not downloaded during prebuild: ' + photo);
    else assert.ok(curatedPhotos.has(photo), 'dish photograph is not downloaded and credited during prebuild: ' + photo);
  }
  const regionalPhotos = [...new Set([...app.matchAll(/img:'([^']+\.jpg)'/g)].map(match => match[1]))];
  assert.ok(regionalPhotos.length >= 9, 'all regional food cards must have a dish-specific photograph');
  for (const photo of regionalPhotos) assert.ok(curatedPhotos.has(photo), 'regional photograph is not bundled: ' + photo);
  assert.ok(downloader.includes('photo-credits.html') && downloader.includes('LicenseShortName'), 'the build must publish photo sources and licence credits');
  assert.ok(app.includes('photo-credits.html'), 'the cookbook must link to the photo credits page');
});


test('header displays the dedicated cookbook logo and the install uses the lightweight app icon', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  const manifest = await readFile(new URL('../public/manifest.json', import.meta.url), 'utf8');
  assert.match(app, /className="brand brand-wordmark" aria-label="Little Red’s Big Cookbook and AI Helper"/);
  assert.match(app, /<b>Little Red’s<\/b>[\s\S]*?<span>Big Cookbook<\/span>[\s\S]*?AND AI HELPER/);
  assert.match(app, /className="brand-mark" aria-label="Little Red’s Big Cookbook app icon"[\s\S]*?cookbook-app-icon\.jpg/);
  assert.match(css, /header \.brand-wordmark/);
  assert.match(manifest, /cookbook-app-icon\.jpg/);
  assert.doesNotMatch(manifest, /cookbook-cover-original\.png/);
  assert.match(app, /install-modal-backdrop/);
  assert.match(app, /installModalOpen/);
  assert.match(app, /installPrompt\.prompt\(\)/);
  assert.doesNotMatch(app, /setPage\('about'\);\s*return;/);
});
test('homepage uses the creator-supplied cookbook cover, never a food photo as the book cover', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const homeStart = app.indexOf('aria-label="Featured cookbook and food photography"');
  assert.ok(homeStart >= 0, 'homepage cover feature must be present');
  const homeSection = app.slice(homeStart, homeStart + 2200);
  assert.match(homeSection, /appImage\('images\/cookbook-cover-original\.png'\)/, 'homepage slideshow must include the original cookbook cover artwork');
  assert.match(homeSection, /cover: true/, 'original cover slide must be explicitly identified as the cover');
  assert.match(homeSection, /slide\.cover \? 'slide-cover-image'/, 'original cover must use the dedicated contain-fit cover styling');
});

test('missing food photos are never replaced with generic illustrations or unrelated dishes', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /image\.hidden = true/, 'missing images should be hidden');
  assert.doesNotMatch(app, /FOOD_FALLBACK|data:image\/svg/, 'no generic illustrated food fallback may be used');
  assert.doesNotMatch(app, /image\.src = appImage\(localImage\)/, 'no unrelated dish may be substituted');
});

test('recipe cards download original full-resolution photographs, not thumbnail previews', async () => {
  const downloader = await readFile(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  assert.match(downloader, /const imageUrls = \[info\.url, info\.thumburl\]/, 'recipe cards must try the original source photograph first and only then use the high-resolution fallback');
  assert.match(downloader, /for \(const imageUrl of imageUrls\)/, 'the downloader must retry the original and high-resolution fallback URLs');
  assert.doesNotMatch(downloader, /fetch\(info\.thumburl \|\| info\.url/, 'thumbnail previews must not be used as final recipe images');
});

test('recipe photographs are fetched at 4K width and reject undersized files', async () => {
  const downloader = await readFile(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  assert.match(downloader, /iiurlwidth: '3840'/, 'recipe photographs must request 4K-width Wikimedia originals');
  assert.match(downloader, /bytes\.length < 90000/, 'undersized recipe photographs must be rejected');
});

test('food photography build requests high-resolution, high-quality originals', async () => {
  const downloader = await readFile(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  assert.match(downloader, /w=1920&q=85&fm=webp/, 'food photographs must be requested at up to 1920px WebP and quality 85');
  assert.match(downloader, /bytes\.length < 30000/, 'tiny or low-quality image responses must be rejected');
  assert.ok(downloader.includes("console.log('Bundled ' + completed + '/' + (photoIds.length + curatedFoodPhotos.length)"), 'the build must report the complete image bundle');
});
