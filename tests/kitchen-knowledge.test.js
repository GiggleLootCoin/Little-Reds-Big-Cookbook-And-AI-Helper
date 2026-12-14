import test from 'node:test';
import assert from 'node:assert/strict';
import { getKitchenKnowledgeContext, getKitchenKnowledgeEntryCount } from '../src/kitchen-knowledge.ts';

test('curated kitchen knowledge returns relevant food-safety notes', () => {
  const result = getKitchenKnowledgeContext('How do I safely store leftover rice?');
  assert.match(result, /Cooked rice safety/);
  assert.match(result, /within 24 hours/);
  assert.doesNotMatch(result, /buttermilk/i);
});

test('curated kitchen knowledge returns relevant substitution limits', () => {
  const result = getKitchenKnowledgeContext('Can I use a flax egg instead of eggs in a cake?');
  assert.match(result, /flax or chia egg/);
  assert.match(result, /does not replace eggs reliably/);
});

test('unrelated questions do not receive irrelevant kitchen notes', () => {
  assert.equal(getKitchenKnowledgeContext('Explain the history of the Roman republic.'), '');
});

test('knowledge collection is expanded and bounded', () => {
  assert.ok(getKitchenKnowledgeEntryCount() >= 10);
  assert.ok(getKitchenKnowledgeContext('chicken temperature').length < 3000);
});
