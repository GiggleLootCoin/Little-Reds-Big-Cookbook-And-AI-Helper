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

test('does not pretend to search the web', () => {
  assert.match(answerOffline([{role:'user',content:'What is the latest news?'}], true), /Live web searching is therefore unavailable/);
});
