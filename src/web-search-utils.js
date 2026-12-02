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
    if (host.endsWith('bing.com') && parsed.pathname.toLowerCase().includes('apiclick')) {
      const target = parsed.searchParams.get('url') || parsed.searchParams.get('u');
      if (target) {
        try {
          const decoded = decodeURIComponent(target);
          if (decoded.startsWith('http://') || decoded.startsWith('https://')) {
            candidate = decoded;
            continue;
          }
        } catch {}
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
  const add = (title, candidate, context) => {
    const url = unwrapSearchResultUrl(candidate);
    if (!url || seen.has(url)) return;
    let parsed;
    try { parsed = new URL(url); } catch { return; }
    if (!/^https?:$/.test(parsed.protocol)) return;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'r.jina.ai' || host === 's.jina.ai' ||
      host === 'bing.com' || host.endsWith('.bing.com') ||
      host === 'google.com' || host.endsWith('.google.com') ||
      host === 'duckduckgo.com' || host.endsWith('.duckduckgo.com') ||
      host === 'search.brave.com' ||
      host === 'search.yahoo.com' ||
      host === 'mojeek.com' || host.endsWith('.mojeek.com')
    ) return;
    seen.add(url);
    results.push({
      title: String(title || parsed.hostname).replace(/\\s+/g, ' ').trim().slice(0, 180),
      url,
      content: String(context || title || '').replace(/\\s+/g, ' ').trim().slice(0, 1800),
      index: results.length + 1,
    });
  };

  // Jina Reader usually returns Markdown links; keep the surrounding excerpt as context.
  const markdownLinks = /\\[([^\\]]{3,220})\\]\\((https?:\\/\\/[^)\\s]+)\\)/g;
  let match;
  while ((match = markdownLinks.exec(raw)) && results.length < limit) {
    const context = raw.slice(Math.max(0, match.index - 220), Math.min(raw.length, match.index + 1400));
    add(match[1], match[2], context);
  }

  // Some engines are rendered as plain URL lines rather than Markdown links.
  if (results.length < limit) {
    const lines = raw.split(/\\r?\\n/);
    for (let i = 0; i < lines.length && results.length < limit; i += 1) {
      const urls = lines[i].match(/https?:\\/\\/[^\\s<>\\])}]+/g) || [];
      for (const candidate of urls) {
        const clean = candidate.replace(/[.,!?;:]+$/, '');
        const title = lines[i].replace(clean, '').replace(/^#+\\s*/, '').trim();
        const context = lines.slice(Math.max(0, i - 1), Math.min(lines.length, i + 3)).join(' ');
        add(title, clean, context);
        if (results.length >= limit) break;
      }
    }
  }
  return results;
}

function decodeHtmlText(value) {
  return String(value || '')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#([0-9]+);/g, (_, code) => String.fromCodePoint(parseInt(code, 10)));
}

function stripHtml(value) {
  return decodeHtmlText(String(value || '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractDuckDuckGoHtmlResults(html, limit = 5) {
  const raw = String(html || '');
  const results = [];
  const seen = new Set();
  const anchors = /<a\b([^>]*\bclass\s*=\s*["'][^"']*\bresult__a\b[^"']*["'][^>]*)>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = anchors.exec(raw)) && results.length < limit) {
    const href = match[1].match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1] || '';
    const url = unwrapSearchResultUrl(decodeHtmlText(href).startsWith('//') ? 'https:' + decodeHtmlText(href) : decodeHtmlText(href));
    if (!url || seen.has(url)) continue;
    let parsed;
    try { parsed = new URL(url); } catch { continue; }
    if (!/^https?:$/.test(parsed.protocol)) continue;
    const host = parsed.hostname.toLowerCase();
    if (host === 'duckduckgo.com' || host.endsWith('.duckduckgo.com')) continue;
    const title = stripHtml(match[2]);
    if (!title) continue;
    const after = raw.slice(match.index + match[0].length, match.index + match[0].length + 1800);
    const snippetMatch = after.match(/class\s*=\s*["'][^"']*\bresult__snippet\b[^"']*["'][^>]*>([\s\S]*?)<\/(?:a|div|td|span)>/i);
    const content = stripHtml(snippetMatch?.[1] || after.slice(0, 700));
    seen.add(url);
    results.push({ title, url, content: content || title, index: results.length + 1 });
  }
  return results;
}


export function extractSearchFeedResults(xml, limit = 5) {
  const raw = String(xml || '');
  const results = [];
  const seen = new Set();
  const items = raw.match(/<(?:item|entry)\b[\s\S]*?<\/(?:item|entry)>/gi) || [];
  for (const item of items) {
    if (results.length >= limit) break;
    const readTag = (name) => {
      const pattern = new RegExp('<' + name + '\\b[^>]*>([\\s\\S]*?)<\\/' + name + '>', 'i');
      const match = item.match(pattern);
      if (match) return decodeHtmlText(match[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' ').trim());
const attr = item.match(new RegExp(`<${name}\\b[^>]*\\bhref=[\"']([^\"']+)`, 'i'));
      return attr ? decodeHtmlText(attr[1]) : '';
    };
    const title = readTag('title');
    const link = readTag('link');
    const url = unwrapSearchResultUrl(link);
    const description = readTag('description') || readTag('summary') || readTag('content');
    if (!title || !url || seen.has(url)) continue;
    let host = '';
    try { host = new URL(url).hostname.toLowerCase(); } catch { continue; }
    if (host.endsWith('bing.com') || host.endsWith('google.com') || host.endsWith('duckduckgo.com')) continue;
    seen.add(url);
    results.push({ title: title.slice(0, 240), url, content: (description || title).slice(0, 1600), index: results.length + 1 });
  }
  return results;
}
