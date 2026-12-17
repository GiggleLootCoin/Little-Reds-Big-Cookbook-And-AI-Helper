import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('image generation backend remains implemented while public project documentation stays high-level', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(edge, /https:\/\/vexa-ai\.pages\.dev\/image/);
  assert.match(edge, /x-forwarded-for/);
  assert.match(edge, /proxy_url/);
  assert.match(edge, /image\/proxy\//);
  assert.match(edge, /result\?\.success !== true/);
  assert.match(edge, /imageGenerationAvailable: true/);
  assert.match(edge, /imageFallbackAvailable: true/);
  assert.match(edge, /async function generateHordeImage/);
  assert.match(edge, /payload.allowCommunityFallback === true/);
  assert.match(app, /The AI Creative Studio tries its free in-app image generator first/);
  assert.match(app, /This sends your image prompt to AI Horde volunteer workers/);
  assert.match(app, /OPEN FREEWEBIMAGE WITH YOUR PROMPT/);
  assert.match(app, /https:\/\/freewebimage\.com\//);
  assert.match(platform, /Trying the built-in free image service/);
  assert.match(platform, /result\?\.done !== true/);
  assert.ok(readme.includes('AI Helper'));
  assert.doesNotMatch(readme, /Vexa|AI Horde|FreeWebImage|Gemini|Google/);
});


test('free image generation tries multiple current Vexa models and continues after rate limits', async () => {
  const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.match(edge, /\["flux", "turbo-img", "kontext", "hd"\]/);
  assert.match(edge, /Vexa model " \+ model \+ " was rate-limited \(HTTP 429\)/);
  assert.match(edge, /checking another available free model/);
  assert.match(edge, /signal: AbortSignal\.timeout\(fastFallback \? 18000 : 35000\)/);
});
