import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const app = await readFile(join(root, 'src', 'App.tsx'), 'utf8');
const stuffed = await readFile(join(root, 'src', 'stuffed-dishes.ts'), 'utf8');
const downloader = await readFile(join(root, 'scripts', 'fetch-food-images.mjs'), 'utf8');
const photoList = downloader.match(/const photoIds = \[([\s\S]*?)\];/);
const localImageRefs = [...new Set([app, stuffed].flatMap(source => [...source.matchAll(/images\/food\/[^'"\s)]+/g)].map(match => match[0])))];
const sectionBlock = app.match(/const knowledgeSectionImages:[\s\S]*?\n};/);
const slideshowBlock = app.match(/const dailyEditorialPhotoPool = \[([\s\S]*?)\n  \];/);
const dailySelectionStart = app.indexOf('const dailyEditorialPhotos = Array.from({ length: 4 }');
const dailySelectionEnd = dailySelectionStart >= 0 ? app.indexOf('\n  });', dailySelectionStart) : -1;
const dailySelectionBlock = dailySelectionStart >= 0 && dailySelectionEnd >= 0
  ? app.slice(dailySelectionStart, dailySelectionEnd + 6)
  : '';
const failures = [];

if (!sectionBlock) failures.push('The knowledge section image map is missing');
if (!slideshowBlock || !dailySelectionBlock) failures.push('The daily homepage slideshow is missing');

const sectionPhotos = sectionBlock
  ? [...sectionBlock[0].matchAll(/src: 'images\/food\/(photo-[^']+\.webp)'/g)].map(match => match[1])
  : [];
const slidePhotos = slideshowBlock
  ? [...slideshowBlock[1].matchAll(/images\/food\/(photo-[^'"]+\.webp)/g)].map(match => match[1])
  : [];

if (sectionPhotos.length !== 16) failures.push('Expected 16 section photographs; found ' + sectionPhotos.length);
if (new Set(sectionPhotos).size !== sectionPhotos.length) failures.push('Knowledge sections reuse one or more photographs');
if (slidePhotos.length !== 28) failures.push('Expected 28 curated photographs in the daily slideshow pool; found ' + slidePhotos.length);
if (new Set(slidePhotos).size !== slidePhotos.length) failures.push('The homepage slideshow pool repeats one or more photographs');
if (dailySelectionBlock && !/length: 4/.test(dailySelectionBlock)) failures.push('The homepage slideshow must select four photographs per day');
if (dailySelectionBlock && !dailySelectionBlock.includes('dailyDayNumber + offset')) failures.push('The homepage slideshow must rotate photographs by date');
if (slidePhotos.some(photo => sectionPhotos.includes(photo))) failures.push('A slideshow photograph is repeated in the knowledge section image set');

for (const retired of [
  'sweet-churros.jpg',
  'photo-1556910636-c508da52e01c.webp',
  'photo-1768875845344-5663fa9acf15.webp',
  'photo-1765005249334-8194ce969b64.webp'
]) {
  try {
    await stat(join(root, 'public', 'images', 'food', retired));
    failures.push('A retired people-containing photograph is still present: ' + retired);
  } catch {
    // Retired photographs must not be part of the generated site.
  }
}
for (const retired of ['lasagne.webp', 'prawn-pasta.webp', 'roast-chicken.webp', 'tomato-soup.webp']) {
  try {
    await stat(join(root, 'public', 'images', retired));
    failures.push('A duplicate homepage copy is still present: ' + retired);
  } catch {
    // Old duplicate homepage copies must not be part of the generated site.
  }
}

const peoplePhotos = [
  'photo-1556910636-c508da52e01c',
  'photo-1768875845344-5663fa9acf15',
  'photo-1765005249334-8194ce969b64',
  'photo-1759409117421-1a64af35f118'
];
for (const id of peoplePhotos) {
  if (app.includes(id) || (photoList && photoList[1].includes(id))) failures.push('A previously identified people photograph is still referenced: ' + id);
}
if (app.includes('images.unsplash.com/photo-')) failures.push('App content still hotlinks an unverified Unsplash image instead of using bundled local assets');

for (const relative of localImageRefs) {
  try {
    const info = await stat(join(root, 'public', relative));
    if (!info.isFile() || info.size < 10000) failures.push(relative + ' is missing or unexpectedly small');
  } catch {
    failures.push(relative + ' is missing');
  }
}

try {
  const icon = await stat(join(root, 'public', 'images', 'cookbook-app-icon.svg'));
  const maskableIcon = await stat(join(root, 'public', 'images', 'cookbook-app-icon-maskable.svg'));
  if (!icon.isFile() || icon.size < 500) failures.push('The cookbook SVG app icon is missing or invalid');
  if (!maskableIcon.isFile() || maskableIcon.size < 300) failures.push('The Android maskable SVG app icon is missing or invalid');
} catch {
  failures.push('The cookbook SVG app icon is missing');
}



if (failures.length) {
  console.error('Cookbook image verification failed:\n' + failures.join('\n'));
  process.exit(1);
}
console.log('Verified ' + localImageRefs.length + ' local food photographs, 16 unique knowledge-section photographs, a 28-photo daily slideshow pool with four rotating selections, no known people-photo references, and both Android app icons.');
