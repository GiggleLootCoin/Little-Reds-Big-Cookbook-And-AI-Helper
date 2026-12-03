import test from 'node:test';
import assert from 'node:assert/strict';
import { scaledIngredient, findIngredientMatches } from '../src/recipe-utils.js';

test('scales whole-number ingredients up and down', () => {
  assert.equal(scaledIngredient('500 g flour', 4, 8), '1000 g flour');
  assert.equal(scaledIngredient('500 g flour', 4, 2), '250 g flour');
});

test('scales decimal and mixed-fraction quantities', () => {
  assert.equal(scaledIngredient('1.5 litres stock', 2, 4), '3 litres stock');
  assert.equal(scaledIngredient('1½ tsp spice', 2, 4), '3 tsp spice');
  assert.equal(scaledIngredient('1 1/2 tsp spice', 2, 4), '3 tsp spice');
  assert.equal(scaledIngredient('½ tsp salt', 2, 4), '1 tsp salt');
});

test('leaves non-numeric ingredient quantities unchanged', () => {
  assert.equal(scaledIngredient('A handful of parsley', 4, 8), 'A handful of parsley');
  assert.equal(scaledIngredient('Salt and black pepper', 4, 8), 'Salt and black pepper');
});

test('does not scale when serving counts are invalid', () => {
  assert.equal(scaledIngredient('200 g rice', 0, 4), '200 g rice');
  assert.equal(scaledIngredient('200 g rice', 4, 0), '200 g rice');
});

const ingredientTestRecipes = [
  { id: 'hash', name: 'Potato and Egg Hash', tags: ['potato'], ingredients: ['2 potatoes', '2 eggs'], time: 20 },
  { id: 'curry', name: 'Aubergine Chickpea Curry', tags: ['aubergine'], ingredients: ['1 aubergine', '1 tin chickpeas'], time: 30 },
  { id: 'pasta', name: 'Courgette Pasta', tags: ['courgette'], ingredients: ['1 courgette', 'pasta'], time: 25 },
];

test('ingredient finder ranks recipes by the number of ingredients matched', () => {
  const matches = findIngredientMatches(ingredientTestRecipes, 'potatoes, eggs, onion');
  assert.equal(matches[0].id, 'hash');
  assert.equal(matches[0].matchCount, 2);
  assert.equal(matches[0].requestedCount, 3);
});

test('ingredient finder recognises common regional ingredient names', () => {
  assert.equal(findIngredientMatches(ingredientTestRecipes, 'eggplant')[0].id, 'curry');
  assert.equal(findIngredientMatches(ingredientTestRecipes, 'zucchini')[0].id, 'pasta');
  assert.equal(findIngredientMatches(ingredientTestRecipes, 'garbanzo beans')[0].id, 'curry');
});

test('ingredient finder uses whole words rather than false substring matches', () => {
  assert.deepEqual(findIngredientMatches(ingredientTestRecipes, 'eggplant').map(recipe => recipe.id), ['curry']);
  assert.deepEqual(findIngredientMatches(ingredientTestRecipes, 'egg').map(recipe => recipe.id), ['hash']);
  assert.deepEqual(findIngredientMatches(ingredientTestRecipes, 'spinach'), []);
});

test('ingredient finder returns no results for an empty ingredient list', () => {
  assert.deepEqual(findIngredientMatches(ingredientTestRecipes, ' , ; '), []);
});


import { filterRecipesByIngredientPreferences } from '../src/recipe-utils.js';

const preferenceRecipes = [
  { id: 'chickpea', name: 'Chickpea Curry', tags: [], ingredients: ['1 tin chickpeas', 'tomatoes'] },
  { id: 'mushroom', name: 'Mushroom Pasta', tags: [], ingredients: ['200 g mushrooms', 'pasta'] },
  { id: 'prawn', name: 'Prawn Pasta', tags: [], ingredients: ['200 g prawns', 'pasta'] },
  { id: 'plain', name: 'Garlic Rice', tags: [], ingredients: ['rice', 'garlic'] },
];

test('preference filters include recipes with any liked ingredient', () => {
  const result = filterRecipesByIngredientPreferences(preferenceRecipes, 'chickpeas, mushrooms');
  assert.deepEqual(result.map(recipe => recipe.id), ['chickpea', 'mushroom']);
});

test('preference filters exclude recipes containing any avoided ingredient', () => {
  const result = filterRecipesByIngredientPreferences(preferenceRecipes, '', 'prawns');
  assert.deepEqual(result.map(recipe => recipe.id), ['chickpea', 'mushroom', 'plain']);
});

test('liked and avoided ingredients combine without allowing an avoided match', () => {
  const result = filterRecipesByIngredientPreferences(preferenceRecipes, 'pasta, chickpeas', 'prawns');
  assert.deepEqual(result.map(recipe => recipe.id), ['chickpea', 'mushroom']);
});

test('empty preferences leave the complete recipe collection unchanged', () => {
  assert.deepEqual(filterRecipesByIngredientPreferences(preferenceRecipes), preferenceRecipes);
});
