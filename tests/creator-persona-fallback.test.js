import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test("every online AI provider receives Red's Ways Of Thinking", async () => {
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  const persona = await readFile(new URL('../supabase/functions/cookbook-ai/red-persona.ts', import.meta.url), 'utf8');
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(platform.includes("import { RED_WAYS_OF_THINKING } from '../supabase/functions/cookbook-ai/red-persona';"));
  assert.ok(platform.includes("KITCHEN_SYSTEM + '\\n\\n' + RED_WAYS_OF_THINKING"));
  assert.ok(persona.includes('Red\'s values are a compass, not a script.'));
  assert.ok(platform.includes("['Vexa AI'"));
  assert.ok(platform.includes("['Kilo free model router'"));
  assert.ok(edge.includes('p_limit: 60'));
});
