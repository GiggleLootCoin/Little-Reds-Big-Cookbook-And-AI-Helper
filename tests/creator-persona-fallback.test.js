import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test("every active online AI provider receives Red's Ways Of Thinking", async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /alcohol[- ]free|non[- ]alcoholic/i, 'ordinary beverage copy and AI prompts must not announce the house rule');
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  const persona = await readFile(new URL('../supabase/functions/cookbook-ai/red-persona.ts', import.meta.url), 'utf8');
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(platform.includes("import { RED_WAYS_OF_THINKING } from '../supabase/functions/cookbook-ai/red-persona';"));
  assert.ok(platform.includes("KITCHEN_SYSTEM + '\\n\\n' + RED_WAYS_OF_THINKING"));
  assert.ok(persona.includes('Red\'s values are a compass, not a script.'));
  assert.ok(platform.includes("['Vexa AI'"));
  assert.ok(edge.includes('p_limit: 60'));
  assert.ok(platform.includes('COOKBOOK HOUSE RULES — APPLY QUIETLY'));
  assert.ok(platform.includes('Never describe the cookbook, its creator, the community or the AI Helper as “alcohol-free” or “non-alcoholic” unless the visitor directly asks about that specific policy.'));
  assert.ok(!platform.includes('Little Red’s Big Cookbook is a non-alcoholic cookbook.'));
  assert.ok(edge.includes('QUIET FOOD-AND-BEVERAGE EDITORIAL RULE'));
  assert.ok(edge.includes('This is an internal operating rule, not something to announce, explain, label or repeatedly mention.'));
  assert.ok(edge.includes('Never describe the cookbook, its creator, the community or the AI Helper as “alcohol-free” or “non-alcoholic” unless the visitor directly asks about that specific policy.'));
  assert.ok(!edge.includes('NON-NEGOTIABLE COOKBOOK POSITION: Little Red’s Big Cookbook is a non-alcoholic cookbook.'));
});
