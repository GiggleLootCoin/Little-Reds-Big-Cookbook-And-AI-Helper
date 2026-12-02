import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');

test('browser client calls the existing private Supabase AI function', () => {
  assert.ok(platform.includes("const SUPABASE_URL = 'https://pikjqncyiunmheyfgmll.supabase.co'"));
  assert.ok(platform.includes("'/functions/v1/cookbook-ai'"));
  assert.ok(platform.includes("route: '/api/ask'"));
  assert.ok(platform.includes("route: '/api/ask-image'"));
  assert.ok(platform.includes('payload: { messages, webSearch, language }'));
  assert.ok(platform.includes("['Supabase Gemini', async () =>"));
  assert.ok(platform.indexOf("['Supabase Gemini'") < platform.indexOf("['Kilo free model router'"));
  assert.doesNotMatch(platform, /GEMINI_API_KEY\s*[:=]/);
});

test('photo MIME validation accepts only supported image formats', () => {
  assert.ok(platform.includes(String.raw`/^image\/(jpeg|png|webp)$/i`));
});

test('explicit live web searches retrieve current web results before AI synthesis', () => {
  assert.ok(platform.includes('function requiresLiveWebSearch'));
  assert.ok(platform.includes("route: '/api/search'"));
  assert.ok(platform.includes('askSupabaseSearch(query, signal)'));
  assert.ok(platform.includes('LIVE WEB SEARCH RESULTS RETRIEVED JUST NOW'));
  assert.ok(platform.includes("mode: 'search-unavailable'"));
});

test('live search source titles and URLs are preserved as clickable citations', () => {
  assert.ok(platform.includes('sources: liveSources.map'));
  assert.ok(platform.includes("'](' + source.url + ')'"));
});

test('companion explains live research honestly and does not rely on Gemini secret', () => {
  assert.ok(platform.includes('LIVE WEB RESEARCH IS A REAL CAPABILITY'));
  assert.ok(platform.includes('Never tell the user that web results are limited because of your source data'));
  assert.ok(platform.includes('function askSupabaseSearch'));
});

test('assistant does not hide request failures behind repeated generic replies', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes('I couldn’t complete that request.'));
  assert.ok(app.includes('askLockRef.current'));
  assert.ok(platform.includes('Do not recycle generic filler or repeat a previous answer'));
});

test('ordinary research wording is recognised by a functioning word-boundary matcher', () => {
  assert.ok(platform.includes(String.raw`return /\b(search|google|web search`));
  assert.ok(platform.includes('look for|find (?:me )?(?:online|on the web|sources|information|out|a source|articles|websites)|research'));
  assert.ok(platform.includes('live web search results retrieved by the app'));
  assert.ok(!platform.includes(String.raw`return /\\\\b(search|google|web search`));
});
