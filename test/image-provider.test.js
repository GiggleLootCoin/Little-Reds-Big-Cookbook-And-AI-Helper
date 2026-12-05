import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('image generation uses the free Vexa endpoint, never the rejected AI Horde backend', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(edge, /https:\/\/vexa-ai\.pages\.dev\/image/);
  assert.match(edge, /x-forwarded-for/);
  assert.match(edge, /x-forwarded-for/);
  assert.match(edge, /\proxy_url/);
  assert.match(edge, /result\?\.success === true/);
  assert.match(edge, /cdn\.veida\.ai/);
  assert.doesNotMatch(edge + app + platform + readme, /aihorde\.net|AI Horde/i);
  assert.match(app, /Vexa’s free no-key image service/);
  assert.match(app, /imageError && \/allowance\/i\.test\(imageError\)/);
  assert.match(app, /https:\/\/vexa-ai\.pages\.dev\//);
  assert.match(app, /https:\/\/freewebimage\.com\//);
  assert.match(platform, /Vexa’s free image service/);
  assert.match(readme, /Vexa AI’s free no-key image endpoint/);
});
