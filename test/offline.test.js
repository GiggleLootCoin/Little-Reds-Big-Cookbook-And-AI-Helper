import test from 'node:test';
import assert from 'node:assert/strict';
import { answerOffline } from '../src/offline-assistant.js';
const ask = text => answerOffline([{ role: 'user', content: text }]);

test('converts Celsius to Fahrenheit without a network request', () => {
  assert.match(ask('Convert 180°C to Fahrenheit'), /356°F/);
});

test('converts common kitchen volumes', () => {
  assert.match(ask('Convert 3 tbsp to ml'), /45 ml/);
});

test('gives cautious UK food-safety temperature guidance', () => {
  assert.match(ask('What temperature is safe for cooking chicken?'), /70°C for 2 minutes/);
});

test('suggests ingredient-led dishes from supplied ingredients', () => {
  const answer = ask('What can I make with eggs, potatoes and tomatoes?');
  assert.match(answer, /omelette/);
  assert.match(answer, /potatoes/);
  assert.match(answer, /shakshuka/);
});

test('gives a question-specific honest offline fallback instead of repeating generic filler', () => {
  const question = 'Can you help me think through a difficult decision?';
  const answer = ask(question);
  assert.ok(answer.includes(question));
  assert.match(answer, /cannot give a reliable answer/i);
  assert.match(answer, /will not make one up/i);
  assert.doesNotMatch(answer, /Let’s work through that together/i);
});

import { scaledIngredient } from '../src/recipe-utils.js';

test('scales whole-number recipe quantities', () => {
  assert.equal(scaledIngredient('200 g flour', 4, 2), '100 g flour');
});

test('scales mixed-number and simple fractional quantities', () => {
  assert.equal(scaledIngredient('1 1/2 cups milk', 4, 2), '0.75 cups milk');
  assert.equal(scaledIngredient('1/2 tsp salt', 4, 8), '1 tsp salt');
});

test('scales Unicode fraction quantities', () => {
  assert.equal(scaledIngredient('½ tsp turmeric', 4, 8), '1 tsp turmeric');
  assert.equal(scaledIngredient('1½ cups oats', 4, 2), '0.75 cups oats');
});

test('leaves unquantified ingredients and invalid serving counts unchanged', () => {
  assert.equal(scaledIngredient('Salt to taste', 4, 8), 'Salt to taste');
  assert.equal(scaledIngredient('200 g flour', 0, 8), '200 g flour');
});
