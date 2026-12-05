import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const app = await readFile(join(root, 'src', 'App.tsx'), 'utf8');
const downloader = await readFile(join(root, 'scripts', 'fetch-food-images.mjs'), 'utf8');
const referencedFoodImages = [...app.matchAll(/appImage\(['"]((?:images\/food\/|images\/)[^'"]+)['"]\)/g)]
  .map(match => match[1]);
const sectionBlock = app.match(/const knowledgeSectionImages:[\s\S]*?\n};/);
const failures = [];
if (!sectionBlock) failures.push('The knowledge section image map is missing');
const slidePhotos = slideshowBlock\n  ? [...slideshowBlock[0].matchAll(/images\\/food\\/(photo-[^'\"]+)\\.webp/g)].map(match => match[1])\n  : [];\nif (slidePhotos.length !== 4) failures.push('Expected four distinct slideshow photographs; found ' + slidePhotos.length);\nif (new Set(slidePhotos).size !== slidePhotos.length) failures.push('The homepage slideshow repeats one or more photographs');\nconst sectionPhotos = sectionBlock
  ? [...sectionBlock[0].matchAll(/src: 'images\/food\/(photo-[^']+\.webp)'/g)].map(match => match[1])
  : [];
if (sectionPhotos.length !== 16) failures.push('Expected 16 section photographs; found ' + sectionPhotos.length);
if (new Set(sectionPhotos).size !== sectionPhotos.length) failures.push('Knowledge sections reuse one or more photographs');\nif (slidePhotos.some(photo => sectionPhotos.includes(photo))) failures.push('A slideshow photograph is repeated in the knowledge section image set');
const peoplePhotos = [
  'photo-1556910636-c508da52e01c',
  'photo-1768875845344-5663fa9acf15',
  'photo-1765005249334-8194ce969b64',
  'photo-1759409117421-1a64af35f118'
];
for (const id of peoplePhotos) {
  if (app.includes(id) || downloader.includes(id)) failures.push('A previously identified people photograph is still referenced: ' + id);
}
if (app.includes('images.unsplash.com/photo-')) failures.push('Homepage or app content still hotlinks an unverified Unsplash image instead of a bundled local asset');
const required = [...new Set([...referencedFoodImages, ...sectionPhotos.map(name => 'images/food/' + name), ...slidePhotos.map(name => 'images/food/' + name)])];
for (const relative of required) {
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
console.log('Verified ' + required.length + ' local food photographs, 16 unique knowledge-section photographs, four separate slideshow photographs, no known people-photo references, and both Android app icons.');
