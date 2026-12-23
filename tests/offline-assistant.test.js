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

test('offline knowledge covers ancient wisdom and balanced modern evidence', () => {
  assert.match(answerOffline(ask('Tell me about ancient philosophy')), /Ancient thought was diverse/);
  assert.match(answerOffline(ask('How do ancient and modern science compare?')), /need not be enemies/);
});
test('offline knowledge can provide outage safety guidance', () => {
  assert.match(answerOffline(ask('What should I do during a power outage?')), /carbon monoxide can kill/);
});
test('offline assistant clearly marks bundled notes as not live search', () => {
  assert.match(answerOffline(ask('What is consciousness?')), /not a live search/);
});
