import { mkdir, writeFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

// One verified ingredient photograph is retained for ingredient discovery.
const photoIds = ["photo-1540420773420-3366772f4999"];

// Full-size, real food photographs for the homepage feature carousel.
// Unsplash photo pages identify the photographers and grant use under the Unsplash License.
const heroFoodPhotos = [
  { file: 'lasagne.jpg', photoId: '5r4vIPqb6GA', label: 'Homemade lasagne' },
  { file: 'prawn-pasta.jpg', photoId: 'OdAPjRo1K1E', label: 'Prawn pasta' },
  { file: 'roast-chicken.jpg', photoId: 'j2M7FShjOQw', label: 'Roast chicken' },
  { file: 'tomato-soup.jpg', photoId: 'iVhVUfWvJHc', label: 'Tomato soup' }
];

// Exact recipe-to-photograph matches from Wikimedia Commons.
// The build downloads each image and its licence metadata together.
const curatedFoodPhotos = [
  { recipe: 'French Crêpes', file: 'sweet-crepes.jpg', title: 'Crêpe, French dessert.jpg' },
  { recipe: 'Turkish-Style Baklava', file: 'sweet-baklava.jpg', title: 'Baklava 1.jpg' },
  { recipe: 'Cinnamon-Sugar Churros', file: 'sweet-churros.jpg', title: 'Mexican churro.jpg' },
  { recipe: 'Sicilian Cannoli', file: 'sweet-cannoli.jpg', title: 'Cannoli siciliani.jpg' },
  { recipe: 'Welsh Cakes', file: 'sweet-welsh-cakes.jpg', title: 'Welsh Cakes at Senedd Cymru.jpg' },
  { recipe: 'Scottish Shortbread', file: 'sweet-shortbread.jpg', title: 'Scottish Shortbread Biscuits.jpg' },
  { recipe: 'Brazilian Chocolate Brigadeiros', file: 'sweet-brigadeiros.jpg', title: 'BrigadeiroBrazil.jpg' },
  { recipe: 'Indian Coconut Ladoo', file: 'sweet-coconut-ladoo.jpg', title: 'Coconut Ladoo Indian Sweets.jpg' },

  { recipe: 'Proper Cottage Pie', file: 'recipe-pie.jpg', title: 'Cottage pie (beef) and shepherds pie (lamb).jpg' },
  { recipe: 'Fish and Chips', file: 'recipe-fish-and-chips.jpg', title: 'A dish of fish and chips containing fried cod, pea puree, tartar sauce and chips.jpg' },
  { recipe: 'Bangers and Mash', file: 'recipe-bangers-and-mash.jpg', title: 'Sausage, mashed potato, and gravy - London, UK.jpg' },
  { recipe: 'Traditional Irish Lamb Stew', file: 'recipe-irish-stew.jpg', title: '-2022-01-06 Bowl of Irish Stew, Trimingham, Norfolk.JPG' },
  { recipe: 'Spaghetti Carbonara', file: 'recipe-carbonara.jpg', title: 'Spaghetti carbonara at restaurant La Famiglia close up.jpg' },
  { recipe: 'Indian Red Lentil Dal', file: 'recipe-red-lentil-dal.jpg', title: 'Golden Glow Dhal - Leon 2023-10-14.jpg' },
  { recipe: 'Chickpea Coconut Curry', file: 'recipe-chickpea-curry.jpg', title: 'Kadle Kene Gassi (Chickpeas and Elephant Foot Yam Coconut Curry).jpg' },
  { recipe: 'Egg Fried Rice', file: 'recipe-egg-fried-rice.jpg', title: 'Egg Fried rice.jpg' },
  { recipe: 'West African-Inspired Jollof Rice', file: 'recipe-jollof-rice.jpg', title: 'Plate of jellof rice.jpg' },
  { recipe: 'Jamaican Coconut Rice and Peas', file: 'recipe-rice-and-peas.jpg', title: 'Rice and Peas.jpg' },
  { recipe: 'Shakshuka', file: 'recipe-shakshuka.jpg', title: 'Shakshuka eggs for breakfast.jpg' },
  { recipe: 'Chicken Shawarma-Style Wraps', file: 'recipe-chicken-shawarma.jpg', title: 'Chicken Shawarma Wrap - Lavash 2024-09-11.jpg' },
  { recipe: 'Classic Apple Crumble', file: 'recipe-apple-crumble.jpg', title: 'Apple Crumble & Custard.jpg' },
  { recipe: 'Creamy Macaroni Cheese', file: 'recipe-macaroni-cheese.jpg', title: 'Baked macaroni and cheese close-up.jpg' },
  { recipe: 'Chickpea Falafel', file: 'recipe-falafel.jpg', title: 'Falafel balls.jpg' },
  { recipe: 'French Ratatouille', file: 'recipe-ratatouille.jpg', title: 'Ratatouille home cooked.jpg' },
  { recipe: 'Fluffy American Pancakes', file: 'recipe-pancakes.jpg', title: 'Pancake Breakfast (Unsplash).jpg' },
  { recipe: 'Greek Lemon Potatoes', file: 'recipe-greek-lemon-potatoes.jpg', title: 'Lemony roasted potatoes (29307744858).jpg' },
  { recipe: 'Moroccan Chickpea Tagine', file: 'recipe-chickpea-tagine.jpg', title: 'Chermoula tagine.jpg' },
  { recipe: 'Slow-Simmered Beef and Vegetable Stew', file: 'recipe-beef-stew.jpg', title: 'Beef stew at the office.jpg' },
  { recipe: 'Homemade Chicken and Vegetable Soup', file: 'recipe-chicken-soup.jpg', title: 'Chicken vegetable soup.jpg' },
  { recipe: 'Golden Homemade Banana Bread', file: 'recipe-banana-bread.jpg', title: 'Banana bread cut into slices.jpg' },
  { recipe: 'Caramelised Garlic and Herb Roast Vegetables', file: 'recipe-roasted-vegetables.jpg', title: 'Liat Portal for Foodie Disorder - Roasted Antipasti Vegetables.jpg' },
  { recipe: 'Mexico regional showcase', file: 'region-mexico.jpg', title: 'Molinasmexcityplatter.jpg' },
  { recipe: 'Sunday Roast Chicken', file: 'recipe-roast-chicken.jpg', title: 'Roasted Whole Chicken.jpg' },
  { recipe: 'Tomato Soup and Grilled Cheese', file: 'recipe-tomato-soup.jpg', title: 'Tomato soup and grilled cheese.JPG' },
  { recipe: 'Homestyle Beef Lasagne', file: 'recipe-lasagne.jpg', title: 'Baked pasta with meat sauce and cheese.jpg' },
  { recipe: 'Garlic Prawn Pasta', file: 'recipe-prawn-pasta.jpg', title: 'Shrimp Garlic Pasta.jpg' }
];

const outputDirectory = join(process.cwd(), 'public', 'images', 'food');
await mkdir(outputDirectory, { recursive: true });
const userAgent = 'LittleRedsBigCookbook/1.0 (https://gigglelootcoin.github.io/Little-Reds-Big-Cookbook-And-AI-Helper/; licensed food photo caching)';
const failures = [];
let completed = 0;

async function downloadIngredientPhoto(id) {
  const destination = join(outputDirectory, id + '.webp');
  try {
    const existing = await stat(destination);
    if (existing.size >= 30000) { completed += 1; return; }
  } catch {}
  const url = 'https://images.unsplash.com/' + id + '?fit=crop&w=1920&q=85&fm=webp';
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { 'User-Agent': userAgent }, signal: AbortSignal.timeout(25000) });
      const type = response.headers.get('content-type') || '';
      if (!response.ok || !type.toLowerCase().startsWith('image/webp')) throw new Error('HTTP ' + response.status + '; content-type ' + (type || 'missing'));
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length < 30000) throw new Error('Ingredient photograph response too small (' + bytes.length + ' bytes)');
      await writeFile(destination, bytes);
      completed += 1;
      return;
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise(resolve => setTimeout(resolve, attempt * 1200));
    }
  }
  failures.push(id + ': ' + (lastError instanceof Error ? lastError.message : String(lastError)));
}

function normaliseTitle(value) {
  return String(value || '').replace(/^File:/i, '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
}
function cleanMetadata(value) {
  return String(value || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
}
function escapeHtml(value) {
  return String(value || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function downloadHeroFoodPhotos() {
  let cursor = 0;
  const failures = [];
  async function worker() {
    while (cursor < heroFoodPhotos.length) {
      const photo = heroFoodPhotos[cursor++];
      try {
        const download = await fetch('https://unsplash.com/photos/' + photo.photoId + '/download?force=true', {
          headers: { 'User-Agent': userAgent },
          redirect: 'follow',
          signal: AbortSignal.timeout(45000)
        });
        if (!download.ok || !download.url.includes('images.unsplash.com/')) {
          throw new Error('Unsplash did not provide a direct image download (' + download.status + ')');
        }
        const imageUrl = new URL(download.url);
        imageUrl.searchParams.set('auto', 'format');
        imageUrl.searchParams.set('fit', 'max');
        imageUrl.searchParams.set('w', '2400');
        imageUrl.searchParams.set('q', '92');
        imageUrl.searchParams.set('fm', 'jpg');
        const response = await fetch(imageUrl, {
          headers: { 'User-Agent': userAgent },
          signal: AbortSignal.timeout(45000)
        });
        const type = (response.headers.get('content-type') || '').toLowerCase();
        if (!response.ok || !type.startsWith('image/')) {
          throw new Error('High-resolution image request failed: HTTP ' + response.status + '; ' + type);
        }
        const bytes = Buffer.from(await response.arrayBuffer());
        if (bytes.length < 100000) throw new Error('Photo is too small (' + bytes.length + ' bytes); refusing to publish a thumbnail');
        await writeFile(join(process.cwd(), 'public', 'images', photo.file), bytes);
        completed += 1;
        console.log('Bundled high-resolution ' + photo.label + ' photograph (' + Math.round(bytes.length / 1024) + ' KB)');
      } catch (error) {
        failures.push(photo.label + ': ' + (error instanceof Error ? error.message : String(error)));
      }
    }
  }
  await Promise.all(Array.from({ length: 2 }, () => worker()));
  if (failures.length) throw new Error('High-resolution homepage food photographs missing: ' + failures.join('; '));
}

async function downloadCuratedFoodPhotos() {
  const api = new URL('https://commons.wikimedia.org/w/api.php');
  api.search = new URLSearchParams({
    action: 'query',
    titles: curatedFoodPhotos.map(photo => 'File:' + photo.title).join('|'),
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: '2400',
    format: 'json',
    formatversion: '2'
  }).toString();
  const metadataResponse = await fetch(api, {
    headers: { 'User-Agent': userAgent, Accept: 'application/json' },
    signal: AbortSignal.timeout(35000)
  });
  if (!metadataResponse.ok) throw new Error('Wikimedia Commons metadata request failed: HTTP ' + metadataResponse.status);
  const metadata = await metadataResponse.json();
  const pages = metadata && metadata.query && Array.isArray(metadata.query.pages) ? metadata.query.pages : [];
  const pageByTitle = new Map(pages.map(page => [normaliseTitle(page.title), page]));
  const credits = [];
  let cursor = 0;

  async function worker() {
    while (cursor < curatedFoodPhotos.length) {
      const photo = curatedFoodPhotos[cursor++];
      try {
        const page = pageByTitle.get(normaliseTitle(photo.title));
        const info = page && page.imageinfo && page.imageinfo[0];
        if (!info || page.missing) throw new Error('Commons file title could not be resolved');
        const imageResponse = await fetch(info.thumburl || info.url, {
          headers: { 'User-Agent': userAgent },
          signal: AbortSignal.timeout(35000)
        });
        const contentType = (imageResponse.headers.get('content-type') || '').toLowerCase();
        if (!imageResponse.ok || !contentType.startsWith('image/jpeg')) {
          throw new Error('Image download failed: HTTP ' + imageResponse.status + '; ' + (contentType || 'no content type'));
        }
        const bytes = Buffer.from(await imageResponse.arrayBuffer());
        if (bytes.length < 45000) throw new Error('Image response too small for a high-resolution food photograph (' + bytes.length + ' bytes)');
        await writeFile(join(outputDirectory, photo.file), bytes);
        const meta = info.extmetadata || {};
        const pageUrl = 'https://commons.wikimedia.org/wiki/' + encodeURIComponent('File:' + photo.title).replace(/%3A/gi, ':');
        credits.push({
          recipe: photo.recipe,
          title: photo.title,
          pageUrl,
          author: cleanMetadata(meta.Artist && meta.Artist.value || meta.Credit && meta.Credit.value || 'Creator not stated'),
          license: cleanMetadata(meta.LicenseShortName && meta.LicenseShortName.value || 'See source page for licence'),
          licenseUrl: meta.LicenseUrl && meta.LicenseUrl.value || 'https://commons.wikimedia.org/wiki/Commons:Licensing'
        });
        completed += 1;
        console.log('Bundled matched photograph for ' + photo.recipe + ' (' + Math.round(bytes.length / 1024) + ' KB)');
      } catch (error) {
        failures.push(photo.recipe + ' (' + photo.title + '): ' + (error instanceof Error ? error.message : String(error)));
      }
    }
  }

  await Promise.all(Array.from({ length: 4 }, () => worker()));
  if (credits.length !== curatedFoodPhotos.length) throw new Error('Not every recipe photo received source and licence metadata.');

  const rows = credits.map(item =>
    '<li><strong>' + escapeHtml(item.recipe) + '</strong><br>' +
    '<a href="' + escapeHtml(item.pageUrl) + '" rel="noreferrer">' + escapeHtml(item.title) + '</a><br>' +
    'Creator: ' + escapeHtml(item.author) + '<br>' +
    'Licence: <a href="' + escapeHtml(item.licenseUrl) + '" rel="noreferrer">' + escapeHtml(item.license) + '</a><br>' +
    '<small>Image resized for display in this cookbook.</small></li>'
  ).join('');
  const creditsPage =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Food Photograph Credits · Little Red’s Big Cookbook</title>' +
    '<style>*{box-sizing:border-box}body{margin:0;background:#100d0f;color:#f8f1e8;font:16px/1.6 system-ui,sans-serif}main{max-width:850px;margin:auto;padding:28px 20px 60px}a{color:#f3c56d}h1{font-size:clamp(2rem,7vw,3.5rem);line-height:1.05;color:#f3c56d}li{padding:16px 0;border-bottom:1px solid #483039}small{color:#cbbdc0}</style></head><body><main>' +
    '<a href="./">← Back to the cookbook</a><h1>Food photograph credits</h1>' +
    '<p>Recipe photographs are sourced from Wikimedia Commons. Each image remains under its original licence; use the source and licence links below for the full terms.</p>' +
    '<ol>' + rows + '</ol></main></body></html>';
  await writeFile(join(process.cwd(), 'public', 'photo-credits.html'), creditsPage, 'utf8');
}

let cursor = 0;
async function ingredientWorker() {
  while (cursor < photoIds.length) await downloadIngredientPhoto(photoIds[cursor++]);
}
await Promise.all(Array.from({ length: 2 }, () => ingredientWorker()));
try {
  await downloadHeroFoodPhotos();
} catch (error) {
  failures.push('High-resolution homepage food photographs: ' + (error instanceof Error ? error.message : String(error)));
}
try {
  await downloadCuratedFoodPhotos();
} catch (error) {
  failures.push('Wikimedia Commons recipe photographs: ' + (error instanceof Error ? error.message : String(error)));
}
console.log('Bundled ' + completed + '/' + (photoIds.length + curatedFoodPhotos.length) + ' cookbook photographs.');
if (failures.length) {
  console.error('Photographs that could not be bundled:\n' + failures.join('\n'));
  throw new Error('Cookbook release blocked: one or more exact, licensed recipe photographs could not be downloaded. No generic or unrelated food images will be substituted.');
}
