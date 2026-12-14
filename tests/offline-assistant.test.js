import test from 'node:test';
import assert from 'node:assert/strict';
import { answerOfflineIfSupported, answerOffline } from '../src/offline-assistant.js';

const ask = content => [{ role: 'user', content }];

test('deterministic calculator handles arithmetic without an AI request', () => {
  assert.equal(answerOfflineIfSupported(ask('Calculate 12 times 8')), '12 times 8 = 96.');
  assert.equal(answerOfflineIfSupported(ask('What is 10 divided by 0?')), 'Division by zero is undefined.');
});

test('deterministic converter handles temperature, mass and volume', () => {
  assert.equal(answerOfflineIfSupported(ask('Convert 180 C to F')), '180°C = 356°F.');
  assert.equal(answerOfflineIfSupported(ask('Convert 2 kg to g')), '2 kg is approximately 2000 g (2 kg).');
  assert.match(answerOfflineIfSupported(ask('Convert 1 cup to ml')), /240 ml/);
});

test('recipe serving multiplier is calculated locally', () => {
  assert.match(answerOfflineIfSupported(ask('Scale recipe from 4 to 6 servings')), /multiply every ingredient by 1.5/);
});

test('ordinary open questions are left for the online AI', () => {
  assert.equal(answerOfflineIfSupported(ask('Why does bread rise?')), null);
});

test('offline fallback still provides a useful bounded answer', () => {
  assert.match(answerOffline(ask('What is 2 plus 2')), /4/);
});
