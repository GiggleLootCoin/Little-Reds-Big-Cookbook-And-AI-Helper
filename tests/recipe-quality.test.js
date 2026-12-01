import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scaledIngredient, findIngredientMatches, getRecipeAllergens, getRecipeSwaps } from '../src/recipe-utils.js';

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
    const image = body.match(/image:\s*appImage\('images\/food\/([^']+)'\)/);
    assert.ok(image, recipe[2] + ' must have a local food photograph');
    imageNames.push(image[1]);
    assert.ok(imageManifest.includes(image[1].replace(/\.jpg$/, '')), recipe[2] + ' image must be listed in the photo asset manifest');
  }
  assert.equal(new Set(imageNames).size, imageNames.length, 'every recipe must have its own photograph');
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

test('screens all fourteen UK allergen groups from named ingredients', () => {
  const found = getRecipeAllergens({ ingredients: [
    'wheat flour', 'prawns', 'eggs', 'salmon', 'peanuts', 'soy sauce',
    'milk', 'almonds', 'celery', 'mustard', 'sesame oil',
    'sulphur dioxide', 'lupin flour', 'mussels',
  ] });
  assert.equal(found.length, 14);
  for (const allergen of ['Cereals containing gluten (wheat)', 'Crustaceans', 'Eggs', 'Fish', 'Peanuts', 'Soybeans', 'Milk', 'Tree nuts', 'Celery', 'Mustard', 'Sesame', 'Sulphites', 'Lupin', 'Molluscs']) {
    assert.ok(found.includes(allergen), 'missing ' + allergen);
  }
});

test('flags dried apricots for a sulphite label check without claiming certainty', () => {
  assert.deepEqual(getRecipeAllergens({ ingredients: ['80 g dried apricots'] }), ['Possible sulphites — check dried-fruit label']);
});

test('every cookbook recipe has practical budget and ingredient swap guidance', () => {
  const source = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const start = source.indexOf('const recipeData = [');
  const end = source.indexOf('\n];', start);
  const data = source.slice(start, end);
  const ids = [...data.matchAll(/\{\s*id:\s*'([^']+)'/g)].map(match => match[1]);
  assert.ok(ids.length >= 20);
  for (const id of ids) {
    const swapsForRecipe = getRecipeSwaps(id);
    assert.equal(swapsForRecipe.length, 2, id + ' must have two practical swaps');
    assert.match(swapsForRecipe[0], /^BUDGET:/);
    assert.match(swapsForRecipe[1], /^SWAP:/);
  }
});
