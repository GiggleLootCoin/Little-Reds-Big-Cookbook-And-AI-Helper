import test from 'node:test';
import assert from 'node:assert/strict';
import { extractReaderSearchResults, unwrapSearchResultUrl } from '../src/web-search-utils.js';

test('extracts real external result links from Reader markdown', () => {
  const results = extractReaderSearchResults(
    '# Search results\n\n[Example research page](https://example.org/research)\nA useful description of the page.\n\n[Another source](https://news.example.net/story)',
    5,
  );
  assert.equal(results.length, 2);
  assert.equal(results[0].url, 'https://example.org/research');
  assert.match(results[0].content, /useful description/);
});

test('unwraps DuckDuckGo redirect URLs', () => {
  const target = 'https://example.org/article?a=1';
  const redirect = 'https://duckduckgo.com/l/?uddg=' + encodeURIComponent(target);
  assert.equal(unwrapSearchResultUrl(redirect), target);
});

test('unwraps Google redirect URLs and excludes search-engine links', () => {
  const target = 'https://example.org/article';
  assert.equal(unwrapSearchResultUrl('https://www.google.com/url?q=' + encodeURIComponent(target)), target);
  const results = extractReaderSearchResults('[Search page](https://www.google.com/search?q=test)');
  assert.equal(results.length, 0);
});

test('ignores malformed links and duplicate results', () => {
  const results = extractReaderSearchResults(
    '[Bad link](javascript:alert(1))\n[Good source](https://example.org/a)\n[Duplicate](https://example.org/a)',
  );
  assert.equal(results.length, 1);
  assert.equal(results[0].url, 'https://example.org/a');
});

test('unwraps Bing tracking redirect URLs', () => {
  const target = 'https://example.org/article';
  const encoded = 'a1' + btoa(target).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/g, '');
  const redirect = 'https://www.bing.com/ck/a?u=' + encoded;
  assert.equal(unwrapSearchResultUrl(redirect), target);
});
