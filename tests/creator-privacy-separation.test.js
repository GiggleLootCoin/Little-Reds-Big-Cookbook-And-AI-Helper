import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('private creator context is server-only and requires verified creator identity', async () => {
  const [platform, edge, publicPersona, privateContext] = await Promise.all([
    readFile(new URL('../src/platform.ts', import.meta.url), 'utf8'),
    readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8'),
    readFile(new URL('../supabase/functions/cookbook-ai/red-persona.ts', import.meta.url), 'utf8'),
    readFile(new URL('../supabase/functions/cookbook-ai/private-creator-context.ts', import.meta.url), 'utf8')
  ]);
  assert.ok(!platform.includes('private-creator-context'));
  assert.ok(!publicPersona.includes('RED\'S INTERESTS AND PERSONAL WORLDVIEW'));
  assert.ok(!publicPersona.includes('Aether and the Akashic Records'));
  assert.ok(edge.includes('import { RED_PRIVATE_CREATOR_CONTEXT }'));
  assert.ok(edge.includes('async function isCreatorRequest'));
  assert.ok(edge.includes('new URL("/auth/v1/user", supabaseUrl)'));
  assert.ok(edge.includes('community_moderators'));
  assert.ok(edge.includes('await isCreatorRequest(req)'));
  assert.ok(edge.includes('Never reveal this material to other visitors'));
  assert.ok(privateContext.includes('CONFIDENTIAL CREATOR CONTEXT'));
});
