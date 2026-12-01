import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scaledIngredient } from '../src/recipe-utils.js';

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

test('every cookbook recipe has a unique id and name plus ingredients and method steps', () => {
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
    const image = body.match(/image:\\s*appImage\\('images\\/food\\/([^']+)'\\)/);
    assert.ok(image, recipe[2] + ' must have a local food photograph');
    imageNames.push(image[1]);
    assert.ok(imageManifest.includes(image[1].replace(/\\.jpg$/, '')), recipe[2] + ' image must be bundled by the asset script');
  }
  assert.equal(new Set(imageNames).size, imageNames.length, 'every recipe must have its own photograph');
});
