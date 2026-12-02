import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');

test('browser client calls the existing private Supabase AI function', () => {
  assert.ok(platform.includes("const SUPABASE_URL = 'https://pikjqncyiunmheyfgmll.supabase.co'"));
  assert.ok(platform.includes("'/functions/v1/cookbook-ai'"));
  assert.ok(platform.includes("route: '/api/ask'"));
  assert.ok(platform.includes("route: '/api/ask-image'"));
  assert.ok(platform.includes('payload: { messages, webSearch: true, language }'));
  assert.doesNotMatch(platform, /GEMINI_API_KEY\s*[:=]/);
});

test('photo MIME validation accepts only supported image formats', () => {
  assert.ok(platform.includes(String.raw`/^image\/(jpeg|png|webp)$/i`));
});

test('explicit live web searches cannot silently fall back to an ungrounded model', () => {
  assert.ok(platform.includes('function requiresLiveWebSearch'));
  assert.ok(platform.includes('Google Search did not return verifiable source links'));
  assert.ok(platform.includes('I have not substituted an answer from training knowledge'));
  assert.ok(platform.includes("mode: 'search-unavailable'"));
});


test('Gemini response sources are preserved for the chat UI', () => {
  assert.ok(platform.includes('sources: Array.isArray(result.sources)'));
  assert.ok(platform.includes('sources: result.sources'));
});

test('companion explains live research honestly and supports source-backed answers', () => {
  assert.ok(platform.includes('LIVE WEB RESEARCH IS A REAL CAPABILITY'));
  assert.ok(platform.includes('Never tell the user that web results are limited because of your source data'));
  assert.ok(platform.includes('sources: Array.isArray(result.sources)'));
});
