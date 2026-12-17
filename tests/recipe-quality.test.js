import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { scaledIngredient, findIngredientMatches } from '../src/recipe-utils.js';

test('scales whole-number ingredient quantities', () => {
  assert.equal(scaledIngredient('200 g flour', 4, 2), '100 g flour');
});

test('scales mixed and unicode fractions', () => {
  assert.equal(scaledIngredient('1½ tsp cinnamon', 4, 2), '0.75 tsp cinnamon');
  assert.equal(scaledIngredient('1 1/2 kg potatoes', 4, 8), '3 kg potatoes');
  assert.equal(scaledIngredient('½ lemon', 4, 8), '1 lemon');
});

test('leaves unquantified ingredients unchanged', () => {
  assert.equal(scaledIngredient('Salt and black pepper, to taste', 4, 8), 'Salt and black pepper, to taste');
});

test('rejects invalid serving counts without changing the ingredient', () => {
  assert.equal(scaledIngredient('200 g flour', 0, 4), '200 g flour');
  assert.equal(scaledIngredient('200 g flour', 4, 0), '200 g flour');
});

test('every cookbook recipe has unique data, a method and its own declared photo asset', () => {
  const source = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const start = source.indexOf('const recipeData = [');
  const end = source.indexOf('\n];', start);
  assert.ok(start >= 0 && end > start, 'recipeData array must exist');
  const data = source.slice(start, end);
  const recipes = [...data.matchAll(/\{\s*id:\s*'([^']+)',\s*name:\s*'([^']+)'([\s\S]*?)\n  \},?/g)];
  assert.ok(recipes.length > 0, 'at least one recipe must be defined');
  const ids = recipes.map(match => match[1]);
  const names = recipes.map(match => match[2]);
  assert.equal(new Set(ids).size, ids.length, 'recipe ids must be unique');
  assert.equal(new Set(names).size, names.length, 'recipe names must be unique');
  const imageNames = [];
  const imageManifest = readFileSync(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  for (const recipe of recipes) {
    const body = recipe[3];
    assert.match(body, /ingredients:\s*\[/, recipe[2] + ' must have ingredients');
    assert.match(body, /steps:\s*\[/, recipe[2] + ' must have method steps');
    const ingredients = body.match(/ingredients:\s*\[([\s\S]*?)\]\s*,\s*steps:/);
    const steps = body.match(/steps:\s*\[([\s\S]*?)\]\s*,?\s*tags:/);
    assert.ok(ingredients && ingredients[1].trim().length > 2, recipe[2] + ' ingredients must not be empty');
    assert.ok(steps && steps[1].trim().length > 2, recipe[2] + ' method must not be empty');
    assert.match(body, /chefTip:\s*["'][^"']+["']/, recipe[2] + ' must include a practical chef note');
    assert.match(body, /time:\s*\d+/, recipe[2] + ' must state an estimated time');
    assert.match(body, /servings:\s*\d+/, recipe[2] + ' must state its serving yield');
    const image = body.match(/image:\s*appImage\('images\/([^']+)'\)/);
    assert.ok(image, recipe[2] + ' must have a local food photograph');
    imageNames.push(image[1]);
    if (image[1].startsWith('food/recipe-')) assert.ok(imageManifest.includes("file: '" + image[1].slice(5) + "'"), recipe[2] + ' exact dish photo must be downloaded and credited');
    else if (image[1].startsWith('food/photo-')) assert.ok(imageManifest.includes(image[1].slice(5).replace(/\.webp$/, '')), recipe[2] + ' ingredient image must be listed in the photo asset manifest');
    else assert.ok(existsSync(new URL('../public/images/' + image[1], import.meta.url)), recipe[2] + ' semantic photo asset must exist');
  }
  assert.equal(new Set(imageNames).size, imageNames.length, 'every recipe must have its own photograph');
  const expectedDishPhotos = {
    pie: 'food/recipe-pie.jpg', fish: 'food/recipe-fish-and-chips.jpg', bangers: 'food/recipe-bangers-and-mash.jpg',
    'irish-stew': 'food/recipe-irish-stew.jpg', carbonara: 'food/recipe-carbonara.jpg', dal: 'food/recipe-red-lentil-dal.jpg',
    chickpea: 'food/recipe-chickpea-curry.jpg', friedrice: 'food/recipe-egg-fried-rice.jpg', jollof: 'food/recipe-jollof-rice.jpg',
    ricepeas: 'food/recipe-rice-and-peas.jpg', shakshuka: 'food/recipe-shakshuka.jpg', shawarma: 'food/recipe-chicken-shawarma.jpg',
    apple: 'food/recipe-apple-crumble.jpg', mac: 'food/recipe-macaroni-cheese.jpg', falafel: 'food/recipe-falafel.jpg',
    ratatouille: 'food/recipe-ratatouille.jpg', pancakes: 'food/recipe-pancakes.jpg', greekpotatoes: 'food/recipe-greek-lemon-potatoes.jpg',
    tagine: 'food/recipe-chickpea-tagine.jpg', 'beef-stew': 'food/recipe-beef-vegetable-stew.jpg', 'chicken-soup': 'food/recipe-chicken-soup.jpg',
    'banana-bread': 'food/recipe-banana-bread.jpg', 'roast-vegetables': 'food/recipe-roasted-vegetables.jpg',
    'roast-chicken': 'food/recipe-roast-chicken.jpg', 'tomato-soup': 'food/recipe-tomato-soup.jpg',
    lasagne: 'food/recipe-lasagne.jpg', 'prawn-pasta': 'food/recipe-garlic-prawn-pasta.jpg'
  };
  for (const recipe of recipes) {
    if (expectedDishPhotos[recipe[1]]) {
      const image = recipe[3].match(/image:\s*appImage\('images\/([^']+)'\)/);
      assert.equal(image?.[1], expectedDishPhotos[recipe[1]], recipe[2] + ' must use its verified dish-specific photograph');
    }
  }
});


test('every stuffed recipe has a unique local dish photograph', () => {
  const source = readFileSync(new URL('../src/stuffed-dishes.ts', import.meta.url), 'utf8');
  const recipes = source.split("id: '").slice(1).map(block => ({ id: block.split("'")[0], image: block.split("image: appImage('images/food/")[1]?.split("'")[0] })).filter(recipe => recipe.image);
  assert.equal(recipes.length, 5, 'all stuffed recipes must have photographs');
  assert.equal(new Set(recipes.map(match => match.id)).size, recipes.length, 'stuffed recipe IDs must be unique');
  assert.equal(new Set(recipes.map(match => match.image)).size, recipes.length, 'stuffed recipe photographs must be unique');
  const downloader = readFileSync(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  for (const match of recipes) {
    const image = match.image;
    if (image === 'stuffed-blue-cheese-burger.webp') {
      assert.ok(existsSync(new URL('../public/images/food/' + image, import.meta.url)), 'blue-cheese burger photo must exist');
    } else {
      assert.ok(downloader.includes("file: '" + image + "'"), image + ' must be in the licensed photo manifest');
    }
  }
});

test('daily dish and sweet treat use separate expanded no-repeat international queues', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes('const dailySavouryNames = uniqueDailyNames(['));
  assert.ok(app.includes('const dailySweetNames = uniqueDailyNames(['));
  assert.ok(app.includes('const dailySweetExclusions = new Set(['));
  assert.ok(app.includes('...dailySavouryNames.map(normaliseDailyName)'));
  assert.ok(app.includes('], dailySweetExclusions);'));
  assert.ok(app.includes('dailySavouryPool[dailyRotationIndex]'));
  assert.ok(app.includes('const dailyDishKey = normaliseDailyName(kitchenDishOfDay?.name || \'\')'));
  assert.ok(app.includes('const queuedDish = dailySavouryPool[dailyRotationIndex]'));
  assert.ok(app.includes('const queuedSweet = dailySweetPool[dailyRotationIndex]'));
  assert.ok(app.includes('Never search backwards for an old sweet'));
  assert.ok(app.includes('!dailySavouryNamePattern.test(queuedSweet.name)'));
  assert.ok(app.includes('normaliseDailyName(queuedSweet.name) !== dailyDishKey'));
   assert.ok(app.includes("appImage(kind === 'sweet' ? 'images/food/photo-1565958011703-44f9829ba187.webp' : 'images/food/photo-1504674900247-0877df9cc836.webp')"), 'daily features must always have a locally bundled category-appropriate serving photograph');
   assert.ok(app.includes('Illustrative savoury serving photograph for '));
   assert.ok(app.includes('Illustrative sweet serving photograph for '));
  assert.ok(!app.includes('DAILY_DISH_FALLBACK_IMAGE'));
  assert.ok(!app.includes('dailySweetPhoto('));
  assert.ok(!app.includes("? 'Tomato soup'"), 'an exhausted dish queue must not silently revert to tomato soup');
  assert.ok(app.includes("A matching photograph for ' + kitchenDishOfDay.name + ' is not available yet"));
  assert.ok(app.includes('...ideaCollections[4].items'));
  assert.ok(app.includes('...ideaCollections[5].items'));
  assert.ok(!app.includes('dailyDayNumber % dailySavouryPool.length'));
  assert.ok(!app.includes('dailyDayNumber % dailySweetPool.length'));
  assert.ok(app.includes('createFreshDailyConcept'));
});
test('ingredient finder uses whole words rather than accidental partial matches', () => {
  const recipes = [
    { id: 'eggplant', name: 'Aubergine Bake', tags: ['aubergine'], ingredients: ['1 aubergine'] },
    { id: 'eggs', name: 'Eggs on Toast', tags: ['egg'], ingredients: ['2 eggs', '2 slices bread'] },
  ];
  const eggMatches = findIngredientMatches(recipes, 'egg');
  assert.deepEqual(eggMatches.map(recipe => recipe.id), ['eggs']);
});

test('ingredient finder understands common regional ingredient names', () => {
  const recipes = [
    { id: 'aubergine', name: 'Aubergine Dish', tags: [], ingredients: ['1 aubergine'] },
    { id: 'prawn', name: 'Prawn Pasta', tags: [], ingredients: ['200 g prawns'] },
    { id: 'courgette', name: 'Courgette Bake', tags: [], ingredients: ['1 courgette'] },
    { id: 'coriander', name: 'Coriander Dal', tags: [], ingredients: ['fresh coriander'] },
  ];
  assert.equal(findIngredientMatches(recipes, 'eggplant')[0].id, 'aubergine');
  assert.equal(findIngredientMatches(recipes, 'shrimp')[0].id, 'prawn');
  assert.equal(findIngredientMatches(recipes, 'zucchini')[0].id, 'courgette');
  assert.equal(findIngredientMatches(recipes, 'cilantro')[0].id, 'coriander');
});

test('ingredient finder recognises plural ingredient names and reads full ingredient lists', () => {
  const recipes = [
    { id: 'tomato', name: 'Tomato Dish', tags: [], ingredients: ['400 g chopped tomatoes'] },
    { id: 'potato', name: 'Potato Dish', tags: [], ingredients: ['500 g potatoes'] },
  ];
  assert.equal(findIngredientMatches(recipes, 'tomatoes')[0].id, 'tomato');
  assert.equal(findIngredientMatches(recipes, 'potatoes')[0].id, 'potato');
});

test('ingredient finder returns no results for an empty ingredient list', () => {
  assert.deepEqual(findIngredientMatches([{ id: 'one', tags: [], ingredients: ['1 onion'] }], '  '), []);
});

test('scales spaced unicode mixed fractions correctly', () => {
  assert.equal(scaledIngredient('1 ½ tbsp olive oil', 4, 2), '0.75 tbsp olive oil');
});

test('ingredient finder recognises minced beef and green onion alternatives', () => {
  const recipes = [
    { id: 'mince', name: 'Beef Pie', tags: [], ingredients: ['500 g beef mince'] },
    { id: 'onion', name: 'Rice Bowl', tags: [], ingredients: ['2 spring onions'] },
    { id: 'beans', name: 'Chickpea Stew', tags: [], ingredients: ['1 tin chickpeas'] },
  ];
  assert.equal(findIngredientMatches(recipes, 'minced beef')[0].id, 'mince');
  assert.equal(findIngredientMatches(recipes, 'green onions')[0].id, 'onion');
  assert.equal(findIngredientMatches(recipes, 'garbanzo beans')[0].id, 'beans');
});

test('ingredient discovery sends selected ingredients straight to the AI for more dish ideas', () => {
  const source = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(source, /setPage\('assistant'\); ask\('Give me several practical dish ideas using these ingredients:/);
});

test('personal recipes never borrow an unrelated stock dish photograph', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes("image: '', intro: recipeDraftNotes.trim()"));
  assert.ok(app.includes('className="photo-no-image"'));
  assert.ok(app.includes('className="book-recipe-no-image"'));
  assert.ok(app.includes("item.image.includes('recipe-roasted-vegetables.jpg')"));
});


test('every printed cookbook contents entry is a direct, working in-page link', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /href=\{'#book-recipe-' \+ recipe\.id\}/);
  assert.match(app, /id=\{'book-recipe-' \+ recipe\.id\}/);
  assert.match(app, /href=\{'#book-section-' \+ section\.id\}/);
  assert.match(app, /id=\{'book-section-' \+ section\.id\}/);
  assert.match(app, /href="#book-health-section"/);
  assert.match(app, /id="book-health-section"/);
  assert.match(app, /className="book-section-tabs no-print"/);
});

test('main cookbook sections are exposed as accessible touch-friendly tabs', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /role="tablist" aria-label="Main cookbook sections"/);
  assert.match(app, /role="tab"/);
  assert.match(app, /aria-selected=\{page === n\[0\]\}/);
});

test('cookbook recipes do not offer alcoholic ingredients or drinks', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const recipeStart = app.indexOf('const recipeData = [');
  const recipeEnd = app.indexOf('const ideaCollections', recipeStart);
  const recipeContent = app.slice(recipeStart, recipeEnd);
  assert.doesNotMatch(recipeContent, /\b(wine|beer|vodka|rum|whisky|whiskey|cocktail|champagne|prosecco|marsala|cider|brandy|liqueur)\b/i);
  assert.match(app, /Tasty Beverages/);
  assert.doesNotMatch(app, /alcohol[- ]free|non[- ]alcoholic/i, 'the house rule must stay out of ordinary cookbook copy');
});

test('Red’s signature wording is present in the welcome letter', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes('An attitude of gratitude will get you to a higher latitude'));
  assert.ok(app.includes('too much cream on my tacos'));
  assert.ok(app.includes('Stay too blessed to be stressed'));
  assert.ok(app.includes('keep on smiling'));
});


test('International Holiday cards use the exact matching roast and biryani photographs', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const block = app.slice(app.indexOf('const internationalHolidayIdeas = ['), app.indexOf('const sweetTreats = ['));
  assert.match(block, /British Christmas roast and sides[^}]*image:'recipe-roast-chicken\.jpg'/);
  assert.match(block, /Indian vegetable biryani[^}]*image:'recipe-vegetable-biryani\.jpg'/);
  assert.ok(app.includes('FESTIVE TABLES & TRADITIONS'));
  assert.ok(!app.includes('A WORLD OF SEASONAL TABLES'));
  const downloader = readFileSync(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  assert.ok(downloader.includes("file: 'recipe-vegetable-biryani.jpg', title: 'Vegetable Biryani.JPG'"));
  assert.ok(downloader.includes("title: 'Vegetable Biryani.JPG'"));
});

test('AI Helper describes the live search that is actually implemented', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes('I can search the live web using free keyless providers'));
  assert.ok(!app.includes('live web search is not currently enabled in this free-only build'));
});

test('daily dish excludes previously featured recipes and uses new inspiration titles', async () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes('const dessertNamePattern ='));
  assert.ok(app.includes("const recipeLabel = String(recipe.name || recipe.id || '')"));
  assert.ok(app.includes('!dessertNamePattern.test(recipeLabel)'));
  assert.ok(app.includes("'molten-lava-cake'"));
  assert.ok(app.includes('previouslyFeaturedDishNames'));
  assert.ok(app.includes('previouslyFeaturedSweetNames'));
  assert.ok(app.includes('uniqueDailyNames'));
  assert.ok(app.includes('dailyRotationStartDay'));
});

test('food photo resolver serves locally bundled food images', async () => {
  const resolver = readFileSync(new URL('../src/food-images.ts', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const downloader = readFileSync(new URL('../scripts/fetch-food-images.mjs', import.meta.url), 'utf8');
  assert.ok(resolver.includes('return basePath + cleanPath;'));
  assert.ok(!resolver.includes('images.unsplash.com'));
  assert.ok(app.includes("appImage('images/food/recipe-roast-chicken.jpg')"));
  assert.ok(app.includes("appImage('images/food/recipe-tomato-soup.jpg')"));
  assert.ok(downloader.includes("file: 'recipe-tomato-soup.jpg', title: 'Tomato soup and grilled cheese.JPG'"));
  assert.ok(app.includes("appImage('images/food/stuffed-peppers.jpg')") || downloader.includes("'stuffed-peppers.jpg'"));
  assert.ok(downloader.includes('"photo-1771962525063-bffd5f4b0b25"'));
  assert.ok(downloader.includes('"photo-1483918793747-5adbf82956c4"'));
});

test('cookbook copy avoids microwave, air-fryer and crisp wording by default', async () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /microwave|air[- ]fryer|crisp/i);
});

test('all four curated beverage collections have their own photograph without a policy disclaimer', async () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const start = app.indexOf("page === 'beverages' ?");
  const end = app.indexOf(") : page === 'stuffed' ?", start);
  assert.ok(start >= 0 && end > start);
  const beveragePage = app.slice(start, end);
  assert.equal((beveragePage.match(/className="beverage-category-photo"/g) || []).length, 4);
  assert.doesNotMatch(beveragePage, /alcohol[- ]free|non[- ]alcoholic/i);
});

test('daily homepage food photographs change in four-image non-overlapping daily batches', async () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes('const dailyEditorialPhotos = Array.from({ length: 4 }'));
  const poolStart = app.indexOf('const dailyEditorialPhotoPool = [');
  const poolEnd = app.indexOf('];', poolStart);
  const pool = poolStart >= 0 && poolEnd > poolStart ? app.slice(poolStart, poolEnd) : '';
  const photoIds = pool.split("appImage('images/food/").slice(1).map(entry => entry.split('.webp')[0]);
  assert.equal(photoIds.length, 28);
  assert.equal(new Set(photoIds).size, 28);
  assert.ok(app.includes('((dailyDayNumber % Math.floor(dailyEditorialPhotoPool.length / 4)) * 4) - dailyDayNumber'));
  assert.ok(app.includes('const dailySweetPool = dailySweetNames.map'));
  assert.ok(app.includes('const dailySavouryNamePattern ='));
  assert.ok(app.includes('...ideaCollections[2].items.filter(name => dailySweetNamePattern.test(name) && !dailySavouryNamePattern.test(name))'));
  assert.ok(app.includes('...ideaCollections[3].items.filter(name => dailySweetNamePattern.test(name) && !dailySavouryNamePattern.test(name))'));
  assert.ok(app.includes('...ideaCollections[4].items.filter(name => !dailySweetNamePattern.test(name) && !dailySavouryNamePattern.test(name))'));
  assert.ok(app.includes('...dailySavouryNames.map(normaliseDailyName)'));
  assert.ok(app.includes('!dailySweetNamePattern.test(queuedDish.name)'));
  assert.ok(app.includes('dailySweetNamePattern.test(queuedSweet.name) &&'));
  assert.ok(app.includes('normaliseDailyName(queuedSweet.name) !== dailyDishKey'));
   assert.ok(app.includes("appImage(kind === 'sweet' ? 'images/food/photo-1565958011703-44f9829ba187.webp' : 'images/food/photo-1504674900247-0877df9cc836.webp')"), 'daily features must always have a locally bundled category-appropriate serving photograph');
   assert.ok(app.includes('Illustrative savoury serving photograph for '));
   assert.ok(app.includes('Illustrative sweet serving photograph for '));
  assert.ok(app.includes('const displayName = name;'));
  assert.ok(app.includes("createFreshDailyConcept('dish'"));
  assert.ok(app.includes("createFreshDailyConcept('sweet'"));
});
