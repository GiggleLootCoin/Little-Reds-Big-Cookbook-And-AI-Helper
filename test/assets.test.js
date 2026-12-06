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


test('header uses the original cover while the installed app uses the latest uploaded logo', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  const manifest = await readFile(new URL('../public/manifest.json', import.meta.url), 'utf8');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const cover = await readFile(new URL('../public/images/cookbook-cover-original.png', import.meta.url));
  const latestLogo = await readFile(new URL('../public/IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png', import.meta.url));
  assert.ok(app.includes('className="cookbook-cover-masthead"'));
  assert.ok(app.includes("appImage('images/cookbook-cover-original.png')"));
  assert.ok(app.includes("appImage('IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png')"), 'latest upload must fill the responsive header backdrop while the original cover remains the fitted foreground logo');
  assert.ok(app.includes('alt="Little Red’s Big Cookbook — original cover artwork by LittleRedBigSmile"'));
  assert.ok(css.includes('cookbook-cover-header'));
  assert.ok(css.includes('height:clamp(220px,30vw,360px)'));
  assert.ok(css.includes('height:clamp(210px,62vw,280px)'));
  assert.ok(css.includes('winterBackdropDrift'));
  assert.ok(manifest.includes('./IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png'));
  assert.ok(html.includes('rel="icon" type="image/png" href="./IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png"'));
  assert.ok(cover.length > 1000);
  assert.ok(latestLogo.length > 1000000, 'the latest creator-uploaded logo must be bundled in the public app assets');
  assert.ok(app.includes('install-modal-backdrop'));
  assert.ok(app.includes('installModalOpen'));
  assert.ok(app.includes('installPrompt.prompt()'));
  assert.ok(!app.includes("setPage('about'); return;"));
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

test('homepage slideshow has four unique photographs separate from recipe cards and knowledge sections', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const downloader = await readFile(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  const map = app.match(/const knowledgeSectionImages:[\s\S]*?\n};/);
  const slideshow = app.match(/aria-label="Featured cookbook and food photography"[\s\S]*?\]\.map/);
  assert.ok(map && slideshow, 'homepage slideshow and knowledge photo map must exist');
  const sectionIds = [...map[0].matchAll(/src: 'images\/food\/(photo-[^']+)\.webp'/g)].map(match => match[1]);
  const slideIds = [...slideshow[0].matchAll(/images\/food\/(photo-[^'"]+)\.webp/g)].map(match => match[1]);
  assert.equal(slideIds.length, 4, 'homepage must have four food photographs plus the original cover');
  assert.equal(new Set(slideIds).size, 4, 'slideshow photographs must all be different');
  assert.ok(slideIds.every(id => !sectionIds.includes(id)), 'slideshow photographs must not repeat section photographs');
  for (const id of slideIds) assert.ok(downloader.includes(id), 'slideshow photograph must be bundled locally: ' + id);
  assert.doesNotMatch(slideshow[0], /images\/lasagne\.webp|images\/prawn-pasta\.webp|images\/roast-chicken\.webp|images\/tomato-soup\.webp/, 'slideshow must not reuse the recipe-card image copies');
});

test('recipe cards use matching replacement photos and remove inaccurate old dishes', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const downloader = await readFile(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  const curated = downloader.match(/const curatedFoodPhotos = \[([\s\S]*?)\n\];/);
  assert.ok(curated, 'curated recipe photo list must exist');
  const replacements = [
    ['photo-1572015124294-488267231e35', 'Garlic prawn pasta'],
    ['photo-1519699788450-ad34386a3bfc', 'Beef stew'],
    ['photo-1687020835955-59528e8c91dd', 'Egg fried rice'],
    ['photo-1764397557799-258db31fe6a4', 'Fish and chips']
  ];
  for (const [id, label] of replacements) {
    assert.ok(app.includes(id), label + ' must use its matching image');
    assert.ok(downloader.includes(id), label + ' image must be bundled locally');
  }
  for (const old of ['recipe-fish-and-chips.jpg', 'recipe-egg-fried-rice.jpg', 'recipe-beef-stew.jpg', 'recipe-prawn-pasta.jpg']) {
    assert.ok(!app.includes(old), 'old inaccurate recipe image must not be used: ' + old);
    assert.ok(!curated[1].includes(old), 'old inaccurate recipe image must not be downloaded: ' + old);
  }
  assert.ok(curated[1].includes("title: 'Cottage pie pot.jpg'"), 'cottage pie must use a real cottage pie photograph, not supermarket packaging');
});

test('churros recipe uses a still-life photo without the old hand-held image', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const downloader = await readFile(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  assert.ok(app.includes("image:appImage('images/food/photo-1702896287488-0a83b9baaab9.webp')"));
  assert.ok(downloader.includes('photo-1702896287488-0a83b9baaab9'));
  assert.ok(!app.includes('sweet-churros.jpg'));
  assert.ok(!downloader.includes("title: 'Mexican churro.jpg'"));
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
  for (const phrase of ['not medical advice', 'seek a qualified healthcare professional', 'not settled scientific proof', 'not reliable proof', 'AI can make mistakes']) {
    assert.ok(!app.toLowerCase().includes(phrase.toLowerCase()), 'blanket disclaimer should not appear: ' + phrase);
  }
  assert.match(app, /Reference Shelf links to the original source material/);
});

test('all 225+ dish inspiration starters can open the AI and request a complete recipe', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /className="idea-recipe-link"/);
  assert.match(app, /setPage\('assistant'\); void ask\('Please turn ' \+ item/);
  assert.match(app, /liked ingredients: ' \+ \(likedIngredients \|\| 'none saved'\)/);
  assert.match(app, /ingredients to avoid: ' \+ \(dislikedIngredients \|\| 'none saved'\)/);
  assert.match(app, /Tap any dish to open Red’s AI Helper/);
});

test('winter hearth includes a muted looping fireplace, controllable natural snowfall and reduced-motion support', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(app.includes('youtube-nocookie.com/embed/mPoW7iEitPE'), 'the seasonal background must include the fireplace video');
  assert.ok(app.includes('autoplay=1&mute=1&controls=0&loop=1'), 'the fireplace must run silently as a looping background');
  assert.ok(app.includes('little-red-seasonal-motion'), 'the seasonal setting must be remembered');
  assert.ok(app.includes('SEASONAL ON') && app.includes('SEASONAL OFF'), 'readers must be able to switch seasonal effects off');
  assert.ok(app.includes('Array.from({ length: 34 }'), 'snowfall must use multiple independently moving flakes');
  assert.ok(css.includes('@keyframes littleRedSnowFall'), 'snow must move naturally down the screen');
  assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'), 'reduced-motion preferences must be respected');
  assert.ok(css.includes('.winter-atmosphere iframe'), 'the fireplace must be layered as a background, not placed in the reading flow');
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
  assert.ok(app.includes('youtube-nocookie.com/embed/mPoW7iEitPE'));
  assert.ok(app.includes('loop=1&playlist=mPoW7iEitPE'));
  assert.ok(!app.includes('playlist=GfBX5iB0sBQ'));
});

test('AI image generation fallback is honest and carries the prompt to FreeWebImage', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const backend = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(app.includes('setImageFallbackUrl(\'https://freewebimage.com/?model=FLUX.2-klein-4B&size=1024x1024&prompt=\' + encodeURIComponent(imagePrompt.trim()))'));
  assert.ok(app.includes('OPEN FREEWEBIMAGE WITH YOUR PROMPT'));
  assert.ok(app.includes('imagePromptForFallback = text.trim()'));
  assert.ok(app.includes('setImagePrompt(imagePromptForFallback)'));
  assert.ok(backend.includes('imageGenerationAvailable: false'));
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
