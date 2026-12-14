import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('kitchen timer and shopping list are local tools with no AI provider calls', async () => {
  const tool = await readFile(new URL('../src/KitchenTools.tsx', import.meta.url), 'utf8');
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(tool, /KITCHEN TIMER/);
  assert.match(tool, /YOUR SHOPPING LIST/);
  assert.match(tool, /localStorage/);
  assert.doesNotMatch(tool, /api\.post|fetch\(/);
  assert.match(app, /import KitchenTools from '\.\/KitchenTools'/);
  assert.match(app, /<KitchenTools \/>/);
});

test('AI Helper runs supported arithmetic and conversions locally before calling an AI provider', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /answerOfflineIfSupported/);
  assert.ok(app.indexOf('answerOfflineIfSupported(msgs)') < app.indexOf("api.post('/api/ask'"));
});
