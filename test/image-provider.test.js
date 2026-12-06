import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('image generation truthfully reports Vexa status and carries prompts to the free external fallback', async () => {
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
  assert.match(edge, /Vexa in-app generation with optional anonymous AI Horde community fallback/);
  assert.match(edge, /async function generateHordeImage/);
  assert.match(edge, /payload.allowCommunityFallback === true/);
  assert.match(app, /The AI Creative Studio tries its free in-app image generator first/);
  assert.match(app, /This sends your image prompt to AI Horde volunteer workers/);
  assert.match(app, /OPEN FREEWEBIMAGE WITH YOUR PROMPT/);
  assert.match(app, /https:\/\/freewebimage\.com\//);
  assert.match(platform, /Trying the built-in free image service/);
  assert.match(platform, /result\?\.done !== true/);
  assert.match(readme, /AI Horde/);
  assert.match(readme, /FreeWebImage/);
  assert.match(readme, /one free generation daily/);
});
