function decodeBase64Url(value) {
  try {
    const normalised = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalised + '='.repeat((4 - normalised.length % 4) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return '';
  }
}

export function unwrapSearchResultUrl(rawUrl) {
  let candidate = String(rawUrl || '').replace(/&amp;/g, '&');
  for (let attempt = 0; attempt < 3; attempt += 1) {
    let parsed;
    try { parsed = new URL(candidate); } catch { return ''; }
    const host = parsed.hostname.toLowerCase();
    if (host.endsWith('duckduckgo.com') && parsed.pathname === '/l/') {
      const target = parsed.searchParams.get('uddg');
      if (target) { candidate = target; continue; }
    }
    if ((host === 'google.com' || host === 'www.google.com') && parsed.pathname === '/url') {
      const target = parsed.searchParams.get('q') || parsed.searchParams.get('url');
      if (target) { candidate = target; continue; }
    }
    if (host.endsWith('bing.com') && parsed.pathname.startsWith('/ck/a')) {
      const encoded = parsed.searchParams.get('u') || '';
      if (encoded.startsWith('a1')) {
        const decoded = decodeBase64Url(encoded.slice(2));
        if (decoded.startsWith('http://') || decoded.startsWith('https://')) {
          candidate = decoded;
          continue;
        }
      }
    }
    return /^https?:$/.test(parsed.protocol) ? parsed.href : '';
  }
  try {
    const parsed = new URL(candidate);
    return /^https?:$/.test(parsed.protocol) ? parsed.href : '';
  } catch {
    return '';
  }
}

export function extractReaderSearchResults(markdown, limit = 5) {
  const raw = String(markdown || '');
  const results = [];
  const seen = new Set();
  const pattern = /\\[([^\\]]{3,180})\\]\\((https?:\\/\\/[^)\\s]+)\\)/g;
  let match;
  while ((match = pattern.exec(raw)) && results.length < limit) {
    const url = unwrapSearchResultUrl(match[2]);
    if (!url || seen.has(url)) continue;
    let parsed;
    try { parsed = new URL(url); } catch { continue; }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'r.jina.ai' || host === 's.jina.ai' ||
      host === 'bing.com' || host.endsWith('.bing.com') ||
      host === 'google.com' || host.endsWith('.google.com') ||
      host === 'duckduckgo.com' || host.endsWith('.duckduckgo.com') ||
      host === 'search.brave.com'
    ) continue;
    seen.add(url);
    const context = raw
      .slice(Math.max(0, match.index - 260), Math.min(raw.length, match.index + 1500))
      .replace(/\\s+/g, ' ')
      .trim()
      .slice(0, 1600);
    results.push({
      title: match[1].replace(/\\s+/g, ' ').trim(),
      url,
      content: context || match[1],
      index: results.length + 1,
    });
  }
  return results;
}
