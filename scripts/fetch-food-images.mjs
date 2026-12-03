import { mkdir, writeFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const photoIds = [
  "photo-1547592180-85f173990554",
  "photo-1579208030886-b937da0925dc",
  "photo-1544025162-d76694265947",
  "photo-1551183053-bf91a1d81141",
  "photo-1546833999-b9f581a1996d",
  "photo-1603894584373-5ac82b2ae398",
  "photo-1603133872878-684f208fb84b",
  "photo-1512058564366-18510be2db19",
  "photo-1516684732162-798a0062be99",
  "photo-1590412200988-a436970781fa",
  "photo-1529006557810-274b9b2fc783",
  "photo-1501446529957-6226bd447c46",
  "photo-1543339494-b4cd4f7ba686",
  "photo-1593001874117-c99c800e3eb8",
  "photo-1476124369491-e7addf5db371",
  "photo-1528207776546-365bb710ee93",
  "photo-1518977676601-b53f82aba655",
  "photo-1565557623262-b51c2513a641",
  "photo-1540420773420-3366772f4999",
  "photo-1722631864812-36f55a8dfcf2",
  "photo-1778449433152-17ebe1083b5b",
  "photo-1708782342502-0ae2053682c2",
  "photo-1620418029653-f708dd37096a",
  "photo-1762631178604-3b79d4d0bff9",
  "photo-1760390952710-b0e010ec4e50",
  "photo-1767065584578-19a28c672512",
  "photo-1519699788450-ad34386a3bfc",
  "photo-1672667509988-baade9ade083",
  "photo-1632931057788-645c49bc0db5",
  "photo-1659603903007-28c60a54687d",
  "photo-1512621776951-a57141f2eefd",
  "photo-1509440159596-0249088772ff",
  "photo-1473093295043-cdd812d0e601",
  "photo-1490645935967-10de6ba17061"
];
const outputDirectory = join(process.cwd(), 'public', 'images', 'food');
await mkdir(outputDirectory, { recursive: true });

const failures = [];
let completed = 0;
async function downloadPhoto(id) {
  const destination = join(outputDirectory, `${id}.webp`);
  try {
    const existing = await stat(destination);
    if (existing.size >= 30000) { completed += 1; console.log(`Using bundled ${id} (${(existing.size / 1024).toFixed(0)} KB)`); return; }
  } catch { /* Download only when the local image is absent. */ }
  const url = `https://images.unsplash.com/${id}?fit=crop&w=1920&q=85&fm=webp`;
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.toLowerCase().startsWith('image/webp')) {
        throw new Error(`HTTP ${response.status}; content-type ${contentType || 'missing'}`);
      }
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length < 30000) throw new Error(`Image response too small to be a high-quality WebP food photograph (${bytes.length} bytes)`);
      await writeFile(destination, bytes);
      completed += 1;
      console.log(`Downloaded ${id} at up to 1920px WebP / quality 85 (${(bytes.length / 1024).toFixed(0)} KB)`);
      return;
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise(resolve => setTimeout(resolve, attempt * 1200));
    }
  }
  failures.push(`${id}: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
}
let cursor = 0;
async function worker() {
  while (cursor < photoIds.length) {
    const id = photoIds[cursor++];
    await downloadPhoto(id);
  }
}
await Promise.all(Array.from({ length: 4 }, () => worker()));
console.log(`Bundled ${completed}/${photoIds.length} cookbook photographs.`);
if (failures.length) {
  console.error('Photographs that could not be bundled:\n' + failures.join('\n'));
  throw new Error('Cookbook release blocked: one or more high-resolution dish photographs could not be downloaded. No generic or placeholder images will be substituted.');
}
