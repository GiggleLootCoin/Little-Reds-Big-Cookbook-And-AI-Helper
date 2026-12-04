import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const app = await readFile(join(root, 'src', 'App.tsx'), 'utf8');
const referencedFoodImages = [...app.matchAll(/appImage\(['"]((?:images\/food\/)[^'"]+)['"]\)/g)]
  .map(match => match[1]);
const sectionImages = [
  'images/food/photo-1540420773420-3366772f4999.webp',
  'images/food/photo-1687592847050-65b620684c9f.webp',
  'images/food/photo-1701190884222-a2139c70ab84.webp',
  'images/food/photo-1556910636-c508da52e01c.webp',
  'images/food/photo-1768875845344-5663fa9acf15.webp',
  'images/food/photo-1765005249334-8194ce969b64.webp',
  'images/food/photo-1495107334309-fcf20504a5ab.webp',
  'images/food/recipe-roasted-vegetables.jpg'
];
const required = [...new Set([...referencedFoodImages, ...sectionImages])];
const failures = [];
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
console.log('Verified ' + required.length + ' local food photographs and both Android app icons.');
