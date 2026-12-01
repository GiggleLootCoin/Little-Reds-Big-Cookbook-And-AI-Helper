import test from 'node:test';
import assert from 'node:assert/strict';
import { extractReaderSearchResults, extractDuckDuckGoHtmlResults, extractSearchFeedResults, unwrapSearchResultUrl } from '../src/web-search-utils.js';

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
  const encoded = 'a1' + btoa(target).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  const redirect = 'https://www.bing.com/ck/a?u=' + encoded;
  assert.equal(unwrapSearchResultUrl(redirect), target);
});


test('extracts real DuckDuckGo HTML search cards and snippets', () => {
  const html = '<div class="result results_links"><h2><a class="result__a" rel="nofollow" href="https://duckduckgo.com/l/?uddg=https%3A%2F%2Fexample.org%2Fstory">Example headline</a></h2><a class="result__snippet">A useful live search excerpt.</a></div>';
  const results = extractDuckDuckGoHtmlResults(html, 5);
  assert.equal(results.length, 1);
  assert.equal(results[0].title, 'Example headline');
  assert.equal(results[0].url, 'https://example.org/story');
  assert.match(results[0].content, /useful live search excerpt/);
});

test('ignores DuckDuckGo internal and malformed HTML result links', () => {
  const html = '<a class="result__a" href="https://duckduckgo.com/about">About DuckDuckGo</a><a class="result__a" href="javascript:alert(1)">Bad result</a>';
  assert.equal(extractDuckDuckGoHtmlResults(html).length, 0);
});


test('extracts external results from a Bing RSS feed', () => {
  const xml = '<?xml version="1.0"?><rss><channel><item><title>Current report</title><link>https://example.org/report</link><description><![CDATA[Fresh search excerpt with details.]]></description></item></channel></rss>';
  const results = extractSearchFeedResults(xml, 5);
  assert.equal(results.length, 1);
  assert.equal(results[0].title, 'Current report');
  assert.equal(results[0].url, 'https://example.org/report');
  assert.match(results[0].content, /Fresh search excerpt/);
});


test('unwraps Bing RSS article redirect links', () => {
  const target = 'https://example.org/news/story';
  const redirect = 'https://www.bing.com/news/apiclick.aspx?ref=feed&url=' + encodeURIComponent(target);
  assert.equal(unwrapSearchResultUrl(redirect), target);
});
