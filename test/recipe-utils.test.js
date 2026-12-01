import test from 'node:test';
import assert from 'node:assert/strict';
import { scaledIngredient } from '../src/recipe-utils.js';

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
