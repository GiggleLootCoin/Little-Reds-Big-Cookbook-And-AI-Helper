import { mkdir, writeFile, stat, rm } from 'node:fs/promises';
import { join } from 'node:path';

// Distinct, people-free still-life photographs for the ingredient finder and knowledge library.
const photoIds = [
  "photo-1540420773420-3366772f4999",
  "photo-1503810473512-f64b56827964",
  "photo-1701190884222-a2139c70ab84",
  "photo-1677223080469-871e10af7632",
  "photo-1766596737206-214abffe65bf",
  "photo-1762926627752-37e9b6b42a26",
  "photo-1690983323310-3f8e55c9272f",
  "photo-1525027684690-6de2d445842b",
  "photo-1687592847050-65b620684c9f",
  "photo-1495107334309-fcf20504a5ab",
  "photo-1773869910064-b3bf8f0f0d97",
  "photo-1769424052115-1631279ce8e7",
  "photo-1571211931381-7078b4203efc",
  "photo-1748675993526-d252e5d3baec",
  "photo-1759965670306-f055ff093752",
  "photo-1577048982768-5cb3e7ddfa23",
  "photo-1760136874880-7747be5b8d17",
  "photo-1739790397103-f1736c44235a",
  "photo-1696177004990-d565c634f935",
  "photo-1630564510761-a560db92a09b",
  "photo-1673021889619-0677506b56ac",
  "photo-1702896287488-0a83b9baaab9",
  "photo-1572015124294-488267231e35",
  "photo-1519699788450-ad34386a3bfc",
  "photo-1687020835955-59528e8c91dd",
  "photo-1764397557799-258db31fe6a4",
  "photo-1540189549336-e6e99c3679fe",
  "photo-1565299624946-b28f40a0ae38",
  "photo-1565299507177-b0ac66763828",
  "photo-1555939594-58d7cb561ad1",
  "photo-1551183053-bf91a1d81141",
  "photo-1476224203421-9ac39bcb3327",
  "photo-1490645935967-10de6ba17061",
  "photo-1512621776951-a57141f2eefd",
  "photo-1546069901-ba9599a7e63c",
  "photo-1504674900247-0877df9cc836",
  "photo-1498837167922-ddd27525d352",
  "photo-1543353071-873f17a7a088",
  "photo-1565958011703-44f9829ba187",
  "photo-1484723091739-30a097e8f929",
  "photo-1525351484163-7529414344d8",
  "photo-1509440159596-0249088772ff",
  "photo-1513104890138-7c749659a591",
  "photo-1547592180-85f173990554",
  "photo-1511690743698-d9d85f2fbf38",
  "photo-1771962525063-bffd5f4b0b25",
  "photo-1483918793747-5adbf82956c4",
  "photo-1769279412284-eb8b20e8ec47",
  "photo-1758705206938-a196ac3ae3bb"
];

// Exact recipe-to-photograph matches from Wikimedia Commons.
// The build downloads each image and its licence metadata together.
const curatedFoodPhotos = [
  { recipe: 'Indian Vegetable Biryani', file: 'recipe-vegetable-biryani.jpg', title: 'Vegetable Biryani.JPG' },
  { recipe: 'Cinnamon-Sugar Churros', file: 'sweet-churros-food.jpg', title: 'Churros.jpeg' },
  { recipe: 'Herby Rice-Stuffed Peppers', file: 'stuffed-peppers.jpg', title: 'Stuffed Peppers.jpg' },
  { recipe: 'Garlic, Herb & Cheese-Stuffed Mushrooms', file: 'stuffed-mushrooms.jpg', title: 'Stuffed mushrooms baked in pan.jpg' },
  { recipe: 'Cinnamon Apple Dumplings', file: 'stuffed-apple-dumplings.jpg', title: 'Apple dumpling, ready to bake.jpg' },
  { recipe: 'Chocolate Molten-Centre Cakes', file: 'stuffed-molten-chocolate-cakes.jpg', title: 'Chocolate lava cake.jpg' },
  { recipe: 'French Crêpes', file: 'sweet-crepes.jpg', title: 'Crêpe, French dessert.jpg' },
  { recipe: 'Turkish-Style Baklava', file: 'sweet-baklava.jpg', title: 'Baklava 1.jpg' },
  { recipe: 'Sicilian Cannoli', file: 'sweet-cannoli.jpg', title: 'Cannoli siciliani.jpg' },
  { recipe: 'Welsh Cakes', file: 'sweet-welsh-cakes.jpg', title: 'Welsh Cakes at Senedd Cymru.jpg' },
  { recipe: 'Scottish Shortbread', file: 'sweet-shortbread.jpg', title: 'Scottish Shortbread Biscuits.jpg' },
  { recipe: 'Brazilian Chocolate Brigadeiros', file: 'sweet-brigadeiros.jpg', title: 'BrigadeiroBrazil.jpg' },
  { recipe: 'Indian Coconut Ladoo', file: 'sweet-coconut-ladoo.jpg', title: 'Coconut Ladoo.JPG' },

  { recipe: 'Fish and Chips', file: 'recipe-fish-and-chips.jpg', title: 'Fish and chips (January 15, 2026).jpg' },
  { recipe: 'Egg Fried Rice', file: 'recipe-egg-fried-rice.jpg', title: 'Egg Fried rice.jpg' },
  { recipe: 'Garlic Prawn Pasta', file: 'recipe-garlic-prawn-pasta.jpg', title: 'Shrimp Pasta.jpg' },
  { recipe: 'Slow-Simmered Beef and Vegetable Stew', file: 'recipe-beef-vegetable-stew.jpg', title: 'Beef stew at the office.jpg' },
  { recipe: 'Proper Cottage Pie', file: 'recipe-pie.jpg', title: 'Cottage pie pot.jpg' },
  { recipe: 'Bangers and Mash', file: 'recipe-bangers-and-mash.jpg', title: 'Sausage, mashed potato, and gravy - London, UK.jpg' },
  { recipe: 'Traditional Irish Lamb Stew', file: 'recipe-irish-stew.jpg', title: '-2022-01-06 Bowl of Irish Stew, Trimingham, Norfolk.JPG' },
  { recipe: 'Spaghetti Carbonara', file: 'recipe-carbonara.jpg', title: 'Spaghetti carbonara at restaurant La Famiglia close up.jpg' },
  { recipe: 'Indian Red Lentil Dal', file: 'recipe-red-lentil-dal.jpg', title: 'Golden Glow Dhal - Leon 2023-10-14.jpg' },
  { recipe: 'Chickpea Coconut Curry', file: 'recipe-chickpea-curry.jpg', title: 'Kadle Kene Gassi (Chickpeas and Elephant Foot Yam Coconut Curry).jpg' },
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
  { recipe: 'Homemade Chicken and Vegetable Soup', file: 'recipe-chicken-soup.jpg', title: 'Chicken vegetable soup.jpg' },
  { recipe: 'Golden Homemade Banana Bread', file: 'recipe-banana-bread.jpg', title: 'Banana bread cut into slices.jpg' },
  { recipe: 'Caramelised Garlic and Herb Roast Vegetables', file: 'recipe-roasted-vegetables.jpg', title: 'Liat Portal for Foodie Disorder - Roasted Antipasti Vegetables.jpg' },
  { recipe: 'Mexico regional showcase', file: 'region-mexico.jpg', title: 'Molinasmexcityplatter.jpg' },
  { recipe: 'Sunday Roast Chicken', file: 'recipe-roast-chicken.jpg', title: 'Roasted Whole Chicken.jpg' },
  { recipe: 'Tomato Soup and Grilled Cheese', file: 'recipe-tomato-soup.jpg', title: 'Tomato soup and grilled cheese.JPG' },
  { recipe: 'Homestyle Beef Lasagne', file: 'recipe-lasagne.jpg', title: 'Baked pasta with meat sauce and cheese.jpg' },
];

const outputDirectory = join(process.cwd(), 'public', 'images', 'food');
await mkdir(outputDirectory, { recursive: true });
// Purge retired images so stale people shots and duplicate homepage copies cannot survive a local rebuild.
await Promise.all([
  'sweet-churros.jpg',
  'photo-1556910636-c508da52e01c.webp',
  'photo-1768875845344-5663fa9acf15.webp',
  'photo-1765005249334-8194ce969b64.webp',
  'recipe-prawn-pasta.jpg'
].map(file => rm(join(outputDirectory, file), { force: true })));
await Promise.all([
  'lasagne.webp',
  'prawn-pasta.webp',
  'roast-chicken.webp',
  'tomato-soup.webp'
].map(file => rm(join(process.cwd(), 'public', 'images', file), { force: true })));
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


async function downloadCuratedFoodPhotos() {
  const api = new URL('https://commons.wikimedia.org/w/api.php');
  api.search = new URLSearchParams({
    action: 'query',
    titles: curatedFoodPhotos.map(photo => 'File:' + photo.title).join('|'),
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: '3840',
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
        let imageResponse;
        let lastImageError;
        // Wikimedia can rate-limit original-file URLs during parallel CI builds.
        // Retry the original first, then use the API-provided 3840px thumbnail URL
        // as a high-resolution fallback; never fall back to a tiny preview.
        const imageUrls = [info.url, info.thumburl].filter((value, index, all) => value && all.indexOf(value) === index);
        for (const imageUrl of imageUrls) {
          for (let attempt = 1; attempt <= 8; attempt += 1) {
            try {
              imageResponse = await fetch(imageUrl, {
                headers: { 'User-Agent': userAgent, Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8' },
                signal: AbortSignal.timeout(50000)
              });
              const type = (imageResponse.headers.get('content-type') || '').toLowerCase();
              if (imageResponse.ok && type.startsWith('image/')) break;
              lastImageError = new Error('HTTP ' + imageResponse.status + '; ' + (type || 'no content type'));
            } catch (error) { lastImageError = error; }
            if (attempt < 8) await new Promise(resolve => setTimeout(resolve, attempt * 5000));
          }
          if (imageResponse && imageResponse.ok && (imageResponse.headers.get('content-type') || '').toLowerCase().startsWith('image/')) break;
        }
        const contentType = (imageResponse && imageResponse.headers.get('content-type') || '').toLowerCase();
        if (!imageResponse || !imageResponse.ok || !contentType.startsWith('image/')) {
          throw new Error('Image download failed after retries: ' + (lastImageError instanceof Error ? lastImageError.message : 'unknown error'));
        }
        const bytes = Buffer.from(await imageResponse.arrayBuffer());
        if (bytes.length < 90000) throw new Error('Image response too small for a high-resolution food photograph (' + bytes.length + ' bytes)');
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

  // Serialize Commons image transfers to avoid triggering HTTP 429 rate limits in CI.
  await worker();
  if (credits.length !== curatedFoodPhotos.length) throw new Error('Not every recipe photo received source and licence metadata.');

  const rows = credits.map(item =>
    '<li><strong>' + escapeHtml(item.recipe) + '</strong><br>' +
    '<a href="' + escapeHtml(item.pageUrl) + '" rel="noreferrer">' + escapeHtml(item.title) + '</a><br>' +
    'Creator: ' + escapeHtml(item.author) + '<br>' +
    'Licence: <a href="' + escapeHtml(item.licenseUrl) + '" rel="noreferrer">' + escapeHtml(item.license) + '</a><br>' +
    '<small>Original full-resolution photograph supplied by Wikimedia Commons.</small></li>'
  ).join('');
  const creditsPage =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Food Photograph Credits · Little Red’s Big Cookbook</title>' +
    '<style>*{box-sizing:border-box}body{margin:0;background:#100d0f;color:#f8f1e8;font:16px/1.6 system-ui,sans-serif}main{max-width:850px;margin:auto;padding:28px 20px 60px}a{color:#f3c56d}h1{font-size:clamp(2rem,7vw,3.5rem);line-height:1.05;color:#f3c56d}li{padding:16px 0;border-bottom:1px solid #483039}small{color:#cbbdc0}</style></head><body><main>' +
    '<a href="./">← Back to the cookbook</a><h1>Food photograph credits</h1>' +
    '<p>Recipe photographs are sourced from Wikimedia Commons. Each image remains under its original licence; use the source and licence links below for the full terms.</p>' +
    '<ol>' + rows + '</ol>' +
    '<h2>Homepage slideshow photographs</h2><ul>' +
    '<li>Indian Vegetable Biryani: Miansari66 — <a href="https://commons.wikimedia.org/wiki/File:Vegetable_Biryani.JPG" rel="noreferrer">Wikimedia Commons · CC0</a></li>' +
    '<li>Lasagne: Elena Leya — <a href="https://unsplash.com/photos/a-piece-of-lasagna-on-a-white-plate-MZLVQdTCUgQ" rel="noreferrer">Unsplash</a></li>' +
    '<li>Prawn pasta: Eduardo Gonzalez — <a href="https://unsplash.com/photos/a-bowl-of-pasta-with-shrimp-and-tomato-sauce-rqnK9xwDg5c" rel="noreferrer">Unsplash</a></li>' +
    '<li>Roasted chicken: Amanda Lim — <a href="https://unsplash.com/photos/roasted-chicken-on-black-metal-grill-e_A-SFvqV08" rel="noreferrer">Unsplash</a></li>' +
    '<li>Tomato soup: Kaptured by Kasia — <a href="https://unsplash.com/photos/a-bowl-of-tomato-soup-with-croutons-and-spinach-8q13bAl89uQ" rel="noreferrer">Unsplash</a></li>' +
    '</ul>' +
    '<h2>Section photograph credits</h2><ul>' +
    '<li>Ingredient discovery greens: Unsplash — <a href="https://images.unsplash.com/photo-1540420773420-3366772f4999" rel="noreferrer">source photograph</a></li>' +
    '<li>Fruit, seeds and spice bowls: Joanie Simon — <a href="https://unsplash.com/photos/an-overhead-shot-of-fruits-seeds-and-spices-in-bowls-2r8BzVYZIeo" rel="noreferrer">Unsplash</a></li>' +
    '<li>Spices and flavour: Jaspreet Kalsi — <a href="https://unsplash.com/photos/a-close-up-of-a-bunch-of-different-types-of-spices-fsMkFcIC3Eo" rel="noreferrer">Unsplash</a></li>' +
    '<li>Knife and chopping board: Sehajpal Singh — <a href="https://unsplash.com/photos/a-cutting-board-with-a-knife-and-chopped-food-on-it-B0noIxDEi-0" rel="noreferrer">Unsplash</a></li>' +
    '<li>Kitchen counter ingredients: Clay Banks — <a href="https://unsplash.com/photos/fresh-ingredients-for-cooking-on-a-kitchen-counter-gpcx-mOXC8Y" rel="noreferrer">Unsplash</a></li>' +
    '<li>Pantry shelves: shawn kim — <a href="https://unsplash.com/photos/shelves-stocked-with-packaged-food-items-and-jars-tuj7KHG2l_0" rel="noreferrer">Unsplash</a></li>' +
    '<li>Food bowls and table: Sergey Kotenev — <a href="https://unsplash.com/photos/a-table-topped-with-bowls-filled-with-different-types-of-food-PiizAdrUf8Y" rel="noreferrer">Unsplash</a></li>' +
    '<li>Pickled vegetables in jars: Monika Grabkowska — <a href="https://unsplash.com/photos/three-pickled-vegetables-in-glass-mason-jars-selective-focus-photography-S3g2H4Acw4g" rel="noreferrer">Unsplash</a></li>' +
    '<li>Garden and regrowing: Seiya Maeda — <a href="https://unsplash.com/photos/a-close-up-of-a-plant-growing-in-a-pot-JRE0_SFiLuw" rel="noreferrer">Unsplash</a></li>' +
    '<li>Seasonal countryside: Benjamin Davies — <a href="https://unsplash.com/photos/landscape-photography-of-field-Zm2n2O7Fph4" rel="noreferrer">Unsplash</a></li>' +
    '<li>Strawberry and lemon iced tea: Blake Wisz — <a href="https://unsplash.com/photos/two-glasses-of-iced-tea-with-strawberries-and-lemon-eyOM6BAaCNE" rel="noreferrer">Unsplash</a></li>' +
    '<li>Fresh fruit smoothie: Brooke Lark — <a href="https://unsplash.com/photos/tilt-shift-lens-photography-of-fruits-in-drinking-glass-qdyBKWSzpSI" rel="noreferrer">Unsplash</a></li>' +
    '<li>Hot chocolate with whipped cream and cinnamon: Emy Abreu — <a href="https://unsplash.com/photos/a-mug-of-hot-chocolate-with-whipped-cream-and-cinnamon-HZZ6OQmYWbE" rel="noreferrer">Unsplash</a></li>' +
    '<li>Lemon and mint iced tea: Elena Leya — <a href="https://unsplash.com/photos/glass-of-iced-tea-with-lemon-and-mint-fDWtPLCPgKU" rel="noreferrer">Unsplash</a></li>' +
    '<li>Fresh herbs and spices: Markus McKay — <a href="https://unsplash.com/photos/fresh-herbs-and-spices-arranged-for-cooking-0hr7hCq_vqQ" rel="noreferrer">Unsplash</a></li>' +
    '<li>Herbs and red chillies: Mila — <a href="https://unsplash.com/photos/bowl-of-fresh-herbs-and-red-chili-peppers-meALIOhWhJs" rel="noreferrer">Unsplash</a></li>' +
    '<li>Fresh green leaves: micheile henderson — <a href="https://unsplash.com/photos/a-bowl-filled-with-green-leaves-on-top-of-a-table-XDXqlmTl2kY" rel="noreferrer">Unsplash</a></li>' +
    '<li>Baking ingredients on a floured surface: Christy Araica — <a href="https://unsplash.com/photos/baking-ingredients-are-prepared-on-a-floured-surface-ybGuWU_jMkE" rel="noreferrer">Unsplash</a></li>' +
    '<li>Measuring tools and baking ingredients: Sixteen Miles Out — <a href="https://unsplash.com/photos/baking-ingredients-and-tools-arranged-on-a-white-surface-KH9iqmoE374" rel="noreferrer">Unsplash</a></li>' +
    '<li>Pantry baking staples: Christian Bowen — <a href="https://unsplash.com/photos/assorted-baking-ingredients-on-table-nyiBwAZu4DE" rel="noreferrer">Unsplash</a></li>' +
    '<li>Cinnamon-sugar churros: J Torres — <a href="https://unsplash.com/photos/a-plate-of-churros-next-to-a-cup-of-coffee-ZO606MdzJi0" rel="noreferrer">Unsplash</a></li>' +
    '<li>Cake and baking tools: Wil Carranza — <a href="https://unsplash.com/photos/a-swiss-roll-cake-with-eggs-and-baking-tools-x25M7vNXQQg" rel="noreferrer">Unsplash</a></li>' +
    '</ul><p>Section photographs are bundled locally from Unsplash and used under the Unsplash License. The section image set uses distinct still-life subjects and contains no stock portraits or cooking models.</p></main></body></html>';
  await writeFile(join(process.cwd(), 'public', 'photo-credits.html'), creditsPage, 'utf8');
}

let cursor = 0;
async function ingredientWorker() {
  while (cursor < photoIds.length) await downloadIngredientPhoto(photoIds[cursor++]);
}
await Promise.all(Array.from({ length: 2 }, () => ingredientWorker()));
try {
  await downloadCuratedFoodPhotos();

} catch (error) {
  failures.push('High-resolution food photographs: ' + (error instanceof Error ? error.message : String(error)));
}
console.log('Bundled ' + completed + '/' + (photoIds.length + curatedFoodPhotos.length) + ' cookbook photographs.');
if (failures.length) {
  console.error('Photographs that could not be bundled:\n' + failures.join('\n'));
  throw new Error('Cookbook release blocked: one or more exact, licensed recipe photographs could not be downloaded. No generic or unrelated food images will be substituted.');
}
