import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('image generation uses the free Veida endpoint, never the rejected AI Horde backend', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(edge, /https:\/\/veida\.ai\/api\/ai/);
  assert.match(edge, /x-anon-id/);
  assert.match(edge, /x-forwarded-for/);
  assert.match(edge, /\/anon-query/);
  assert.match(edge, /data\?\.wall === true/);
  assert.match(edge, /cdn\.veida\.ai/);
  assert.doesNotMatch(edge + app + platform + readme, /aihorde\.net|AI Horde/i);
  assert.match(app, /Veida’s free anonymous image service/);
  assert.match(app, /imageError && \/allowance\/i\.test\(imageError\)/);
  assert.match(app, /https:\/\/veida\.ai\//);
  assert.match(app, /https:\/\/freewebimage\.com\//);
  assert.match(platform, /Veida’s free image service/);
  assert.match(readme, /Veida AI’s anonymous free image endpoint/);
});
