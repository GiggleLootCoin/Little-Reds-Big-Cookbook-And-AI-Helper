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
  const regionalPhotos = [...new Set([...app.matchAll(/img:'([^']+\.(?:webp|jpg))'/g)].map(match => match[1]))];
  assert.ok(regionalPhotos.length >= 9, 'all regional food cards must have a dish-specific photograph');
  for (const photo of regionalPhotos) {
    if (photo.startsWith('photo-')) assert.ok(ingredientPhotos.has(photo), 'regional photograph is not downloaded: ' + photo);
    else assert.ok(curatedPhotos.has(photo), 'regional photograph is not bundled: ' + photo);
  }
  assert.ok(downloader.includes('photo-credits.html') && downloader.includes('LicenseShortName'), 'the build must publish photo sources and licence credits');
  assert.ok(app.includes('photo-credits.html'), 'the cookbook must link to the photo credits page');
});


test('original cookbook cover stays intact in the responsive header and is used for the app icon', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  const manifest = await readFile(new URL('../public/manifest.json', import.meta.url), 'utf8');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const cookbookCover = await readFile(new URL('../public/images/cookbook-cover-original.png', import.meta.url));
  assert.ok(app.includes('className="cookbook-cover-masthead"'));
  assert.ok(app.includes("src={appImage('images/cookbook-cover-original.png')}"), 'compact creator-supplied artwork is the header image');
  const header = app.slice(app.indexOf('<header className="cookbook-cover-header">'), app.indexOf('</header>'));
  assert.ok(header.includes("images/cookbook-cover-original.png"), 'creator artwork is used in the header');
  assert.ok(header.includes('alt="Little Red’s Big Cookbook — original cover artwork by LittleRedBigSmile"'), 'the original cover has meaningful accessible text');
  assert.ok(header.includes('alt="Little Red’s Big Cookbook — original cover artwork by LittleRedBigSmile"'), 'compact masthead carries the exact creator branding');
  assert.ok(css.includes('.cookbook-cover-masthead>img'), 'compact masthead title is styled for the mobile header');
  assert.ok(css.includes('cookbook-cover-header'));
  assert.ok(css.includes('object-fit:contain!important'));
  assert.ok(css.includes('background-image:none!important'));
  assert.ok(css.includes('winter-atmosphere iframe'));
  assert.ok(manifest.includes('./images/cookbook-cover-original.png'));
  assert.match(html, /rel="icon" type="image\/png"[^>]*href="\.\/images\/cookbook-cover-original\.png\?v=20261211-cover-icon-final"/);
  const icons = JSON.parse(manifest).icons;
  assert.ok(icons.some(icon => icon.src.includes('cookbook-cover-original.png') && icon.type === 'image/png' && icon.purpose === 'any'));
  assert.ok(icons.some(icon => icon.src.includes('cookbook-cover-original.png') && icon.type === 'image/png' && icon.purpose === 'maskable'));
  assert.ok(!icons.some(icon => icon.type === 'image/svg+xml'), 'Android install icons must not depend on external images inside SVG wrappers');
  assert.ok(cookbookCover.length > 1000000, 'original creator cookbook cover must be bundled as the app icon');
  assert.ok((app.match(/https:\/\/m\.youtube\.com\/channel\/UCESaIz5i9XJp1Gk7OV_l28g/g) || []).length >= 4, 'all creator links use the updated channel');
});
test('homepage uses the creator-supplied cookbook cover, never a food photo as the book cover', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const slideData = app.slice(app.indexOf('const dailyHeroSlides = ['), app.indexOf('const dailySweetPool = ['));
  const homeStart = app.indexOf('aria-label="Featured cookbook and food photography"');
  assert.ok(homeStart >= 0, 'homepage cover feature must be present');
  const homeSection = app.slice(homeStart, homeStart + 2200);
  assert.match(slideData, /appImage\('images\/cookbook-cover-original\.png'\)/, 'homepage slideshow data must include the original cookbook cover artwork');
  assert.match(slideData, /cover: true/, 'original cover slide must be explicitly identified as the cover');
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

test('homepage slideshow has four unique photographs separate from recipe cards and knowledge sections', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const downloader = await readFile(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  const map = app.match(/const knowledgeSectionImages:[\s\S]*?\n};/);
  const pool = app.match(/const dailyEditorialPhotoPool = \[([\s\S]*?)\n  \];/);
  const dailySelection = app.match(/const dailyEditorialPhotos = Array\.from\(\{ length: 4 \}[\s\S]*?\n  \}\);/);
  assert.ok(map && pool && dailySelection, 'homepage slideshow and knowledge photo map must exist');
  const sectionIds = [...map[0].matchAll(/src: 'images\/food\/(photo-[^']+)\.webp'/g)].map(match => match[1]);
  const poolIds = [...pool[1].matchAll(/images\/food\/(photo-[^'"]+)\.webp/g)].map(match => match[1]);
  assert.ok(poolIds.length >= 5, 'daily slideshow must have a pool of at least five distinct curated photographs');
  assert.equal(new Set(poolIds).size, poolIds.length, 'daily slideshow photo pool must not contain duplicates');
  assert.match(dailySelection[0], /length: 4/, 'four food photographs must be selected for each day');
  assert.match(dailySelection[0], /dailyDayNumber \+ offset/, 'the selected slideshow images must rotate by date');
  assert.ok(poolIds.every(id => !sectionIds.includes(id)), 'slideshow photographs must not repeat knowledge-section photographs');
  for (const id of poolIds) assert.ok(downloader.includes(id), 'slideshow photograph must be bundled locally: ' + id);
  assert.doesNotMatch(pool[1], /photo-1702896287488|photo-1572015124294|photo-1519699788450|photo-1687020835955|photo-1764397557799/, 'slideshow must not reuse recipe-card image copies');
});

test('recipe cards use matching replacement photos and remove inaccurate old dishes', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const downloader = await readFile(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  const curated = downloader.match(/const curatedFoodPhotos = \[([\s\S]*?)\n\];/);
  assert.ok(curated, 'curated recipe photo list must exist');
  const replacements = [
    ['recipe-garlic-prawn-pasta.jpg', 'Garlic prawn pasta', "recipe: 'Garlic Prawn Pasta'"],
    ['recipe-beef-vegetable-stew.jpg', 'Beef stew', "recipe: 'Slow-Simmered Beef and Vegetable Stew'"],
    ['recipe-egg-fried-rice.jpg', 'Egg fried rice', "recipe: 'Egg Fried Rice'"],
    ['recipe-fish-and-chips.jpg', 'Fish and chips', "recipe: 'Fish and Chips'"]
  ];
  for (const [file, label, creditRecord] of replacements) {
    assert.ok(app.includes(file), label + ' must use its matching image');
    assert.ok(downloader.includes(file) && curated[1].includes(creditRecord), label + ' image must be bundled with its matching source credit');
  }
  for (const old of ['recipe-beef-stew.jpg', 'recipe-prawn-pasta.jpg']) {
    assert.ok(!app.includes(old), 'old inaccurate recipe image must not be used: ' + old);
    assert.ok(!curated[1].includes(old), 'old inaccurate recipe image must not be downloaded: ' + old);
  }
  assert.ok(curated[1].includes("title: 'Cottage pie pot.jpg'"), 'cottage pie must use a real cottage pie photograph, not supermarket packaging');
});

test('churros recipe uses a still-life photo without the old hand-held image', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const downloader = await readFile(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  assert.ok(app.includes("image:appImage('images/food/sweet-churros-food.jpg')"));
  assert.ok(downloader.includes("file: 'sweet-churros-food.jpg'"));
  assert.ok(downloader.includes("title: 'Churros.jpeg'"));
  assert.ok(!app.includes('photo-1702896287488-0a83b9baaab9'));
});

test('knowledge sections use distinct local still-life photographs without stock people', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const downloader = await readFile(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  const verifier = await readFile(new URL('../scripts/verify-section-images.mjs', import.meta.url), 'utf8');
  const map = app.match(/const knowledgeSectionImages:[\s\S]*?\n};/);
  assert.ok(map, 'knowledge section photo map must exist');
  const ids = [...map[0].matchAll(/src: 'images\/food\/(photo-[^']+)\.webp'/g)].map(match => match[1]);
  assert.equal(ids.length, 16, 'all 16 knowledge sections must have a photograph');
  assert.equal(new Set(ids).size, 16, 'each knowledge section must have a different photograph');
  for (const id of ids) {
    assert.ok(downloader.includes(id), 'section photograph must be bundled locally: ' + id);
  }
  const photoList = downloader.match(/const photoIds = \[([\s\S]*?)\];/);
  assert.ok(photoList, 'download list must exist');
  for (const id of ['photo-1556910636-c508da52e01c', 'photo-1768875845344-5663fa9acf15', 'photo-1765005249334-8194ce969b64', 'photo-1759409117421-1a64af35f118']) {
    assert.ok(!app.includes(id) && !photoList[1].includes(id), 'unrelated people photograph must not be selected: ' + id);
  }
  assert.ok(verifier.includes('Knowledge sections reuse one or more photographs'));
  assert.ok(verifier.includes('no known people-photo references'));
  assert.match(app, /className="tips-topic-thumb"/, 'topic summaries must show their own relevant photographs');
  assert.doesNotMatch(app, /className="tips-topic-hero"/, 'the same topic photograph must not be repeated again when expanded');
});

test('public reference shelf is linked and user-facing copy avoids blanket defensive disclaimers', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const references = await readFile(new URL('../public/references.html', import.meta.url), 'utf8');
  assert.match(app, /references\.html/);
  for (const phrase of ['WHO — Food safety', 'NHS', 'Food Standards Agency', 'Royal Horticultural Society']) {
    assert.ok(references.includes(phrase), 'reference shelf must include ' + phrase);
  }
  for (const phrase of ['not medical advice', 'seek a qualified healthcare professional', 'not settled scientific proof', 'not reliable proof']) {
    assert.ok(!app.toLowerCase().includes(phrase.toLowerCase()), 'blanket disclaimer should not appear: ' + phrase);
  }
  assert.match(app, /AI can make mistakes, misunderstand context or provide information that is incomplete or out of date/);
  assert.match(app, /Reference Shelf links to the original source material/);
});

test('all 225+ dish inspiration starters can open the AI and request a complete recipe', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /className="idea-recipe-link"/);
  assert.match(app, /setPage\('assistant'\); void ask\('Please turn ' \+ item/);
  assert.match(app, /Please turn ' \+ item \+ ' into a complete, dependable recipe for 4 servings/);
  assert.doesNotMatch(app, /likedIngredients|dislikedIngredients|liked ingredients:|ingredients to avoid:/, 'dish starters must not reintroduce likes or dislikes');
  assert.ok(app.includes('Tap the heart on any cookbook recipe to keep it here.'), 'saved recipes use hearts, not likes or dislikes');
  assert.match(app, /Tap any dish to open Red’s AI Helper/);
});

test('winter hearth includes a muted looping fireplace, controllable natural snowfall and reduced-motion support', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(app.includes("appImage('1796534781944.gif')"), 'the seasonal background must use Red’s original uploaded looping fireplace GIF');
  assert.ok(!app.includes('youtube.com/embed/'), 'the fireplace must not depend on an embedded YouTube player');
  assert.ok(app.includes('little-red-seasonal-motion'), 'the seasonal setting must be remembered');
  assert.ok(app.includes('SEASONAL ON') && app.includes('SEASONAL OFF'), 'readers must be able to switch seasonal effects off');
  assert.ok(app.includes('Array.from({ length: 34 }'), 'snowfall must use multiple independently moving flakes');
  assert.ok(css.includes('@keyframes littleRedSnowFall'), 'snow must move naturally down the screen');
  assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'), 'reduced-motion preferences must be respected');
  assert.ok(css.includes('.winter-fireplace-gif'), 'the original animated GIF must be layered as a full-screen background');
  assert.ok(css.includes('--winter-wine') && css.includes('--winter-gold'), 'the seasonal palette must use the cookbook burgundy and gold identity');
});

test('International Holidays and Seasonal Meals is a visible cookbook destination', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(app.includes("['holidays', 'Seasonal Meals']"));
  assert.ok(app.includes("page === 'holidays'"));
  assert.ok(app.includes('International Holidays & Seasonal Meals.'));
  assert.ok(app.includes('International celebration calendar'));
  assert.ok(css.includes('.seasonal-meal-grid'));
});
test('seasonal toggle controls actual atmosphere and mobile header remains sticky', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(app.includes('data-seasonal-motion={seasonalMotion ? "on" : "off"}'));
  assert.ok(app.includes('setSeasonalMotion(value => !value)'));
  assert.ok(css.includes('.app[data-seasonal-motion="off"] .winter-atmosphere'));
  assert.match(css, /@media\(max-width:760px\)\{\s*header\.cookbook-cover-header\{position:sticky!important/);
});

test('fireplace loop playlist matches the embedded fireplace video', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes("appImage('1796534781944.gif')"));
  assert.ok(app.includes('winter-fireplace-gif'));
  assert.ok(!app.includes('youtube.com/embed/'));
});

test('AI image generation fallback is honest and carries the prompt to FreeWebImage', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const backend = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(app.includes('setImageFallbackUrl(\'https://freewebimage.com/?model=FLUX.2-klein-4B&size=1024x1024&prompt=\' + encodeURIComponent(imagePrompt.trim()))'));
  assert.ok(app.includes('OPEN FREEWEBIMAGE WITH YOUR PROMPT'));
  assert.ok(app.includes('imagePromptForFallback = text.trim()'));
  assert.ok(app.includes('setImagePrompt(imagePromptForFallback)'));
  assert.ok(backend.includes('imageGenerationAvailable: true'));
  assert.ok(backend.includes('async function generateHordeImage'));
  assert.ok(backend.includes('payload.allowCommunityFallback === true'));
  assert.ok(app.includes('checked={allowCommunityImageFallback}'));
  assert.ok(app.includes('This sends your image prompt to AI Horde volunteer workers'));
  assert.ok(backend.includes('imageFallbackAvailable: true'));
  assert.ok(backend.includes('https://freewebimage.com/'));
});

test('Red’s AI Helper protects free thought and avoids boilerplate referrals', async () => {
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const shelf = await readFile(new URL('../public/references.html', import.meta.url), 'utf8');
  for (const source of [platform, edge]) {
    assert.match(source, /intellectual freedom/i);
    assert.match(source, /without ridicule/i);
    assert.match(source, /generic disclaimers/i);
    assert.match(source, /appeals to authority/i);
  }
  assert.match(platform, /clearly distinguish established evidence, plausible explanations, hypotheses, personal viewpoints and open questions/);
  assert.match(shelf, /not instructions about what you must think/);
  assert.match(shelf, /free to question, compare and draw their own conclusions/);
  assert.doesNotMatch(app, /follow local water-authority advice|authorities say it is unsafe|officially approved water/i);
  assert.match(app, /Further reading &amp; source notes/);
  assert.match(app, /hydration-note/);
  assert.match(app, /source-note/);
});


test('winter palette is subdued, sticky header is not trapped by overflow, and seasonal meals have a direct shortcut', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(app.includes('className="seasonal-page-shortcut"'));
  assert.ok(app.includes("setPage('holidays')"));
  assert.ok(app.includes('Lunar New Year'));
  assert.ok(app.includes('Nowruz'));
  assert.ok(app.includes('Mid-Autumn Festival'));
  assert.ok(app.includes('Hanukkah, Christmas & Kwanzaa'));
  assert.match(css, /\.app\{\s*overflow:clip!important/);
  assert.match(css, /--paper:#171316/);
  assert.match(css, /--card:#251c21/);
  assert.ok(css.includes('.international-calendar-grid'));
});

test('daily featured dishes rotate by date and use dish-matched photographs', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const downloader = await readFile(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  assert.match(app, /getUTCFullYear\(\)/, 'daily content must use a single worldwide date');
  assert.match(app, /Date\.UTC\(now\.getUTCFullYear\(\)/, 'the daily rollover must happen at one shared UTC midnight');
  assert.match(app, /const dailySavouryPool = \[\.\.\.recipeData, \.\.\.stuffedDishes\]/);
  assert.ok(app.includes("'cinnamon-apple-dumplings'"), 'sweet apple dumplings must never enter the main meal rotation');
  assert.match(app, /const dailyDishIndex = \(\(dailyDayNumber % dailySavouryPool\.length\)/);
  assert.match(app, /window.addEventListener\('focus', refreshDailyDate\)/, 'daily features refresh when a visitor returns to an open tab');
  assert.match(app, /window.addEventListener\('pageshow', refreshDailyDate\)/, 'daily features refresh when a page is restored from the browser cache');
  assert.match(app, /document.addEventListener\('visibilitychange', refreshDailyDate\)/, 'daily features refresh when a background tab becomes visible');
  assert.match(app, /const dailySweetPool = \[\.\.\.sweetTreats\.filter\(recipe => recipe\.id !== 'sweet-baklava'\), \.\.\.dailySweetExtras, \.\.\.sweetTreats\.filter\(recipe => recipe\.id === 'sweet-baklava'\)\]/, 'baklava is deferred to the end of the expanded rotation while all other published sweets and existing dessert recipes remain available');
  assert.match(app, /return nonMealRecipeIds.has\(recipeId\) \|\| dessertNamePattern.test\(recipeLabel\)/, 'only existing sweet or breakfast recipes may be added to the sweet rotation');
  assert.match(app, /const dailySweetIndex = \(\(dailyDayNumber % dailySweetPool\.length\)/, 'the sweet selection must advance with the shared date');
  const sweetRotation = Array.from({ length: 11 }, (_, day) => (20801 + day) % 11);
  assert.equal(new Set(sweetRotation).size, 12, 'the expanded eleven-day sweet rotation must not repeat a treat before every entry has appeared');
  assert.ok(sweetRotation.every((index, day) => day === 0 || index !== sweetRotation[day - 1]), 'consecutive dates must always select different treats');
  assert.match(app, /src=\{kitchenDishOfDay\.image\} alt=\{kitchenDishOfDay\.name\}/);
  assert.match(app, /src=\{sweetTreatOfDay\.image\} alt=\{sweetTreatOfDay\.name\}/);
  for (const [recipe, file] of [
    ['Fish and Chips', 'recipe-fish-and-chips.jpg'],
    ['Egg Fried Rice', 'recipe-egg-fried-rice.jpg'],
    ['Garlic Prawn Pasta', 'recipe-garlic-prawn-pasta.jpg'],
    ['Slow-Simmered Beef and Vegetable Stew', 'recipe-beef-vegetable-stew.jpg']
  ]) {
    assert.ok(app.includes(file), recipe + ' must use its own matching photo');
    assert.ok(downloader.includes("recipe: '" + recipe + "', file: '" + file + "'"), recipe + ' must be bundled through its matching photo credit record');
  }
});

test('image verification scans complete source files and checks every referenced local food asset', async () => {
  const verifier = await readFile(new URL('../scripts/verify-section-images.mjs', import.meta.url), 'utf8');
  assert.match(verifier, /new Set\(\[app, stuffed\]\.flatMap\(source => \[\.\.\.source\.matchAll/);
  assert.doesNotMatch(verifier, /new Set\(\[\.\.\.app, \.\.\.stuffed\]/, 'the verifier must not scan source strings one character at a time');
  assert.match(verifier, /for \(const relative of localImageRefs\)/, 'every referenced food image must be checked on disk');
});
