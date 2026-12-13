const origin = 'https://gigglelootcoin.github.io';
const supabase = 'https://rdwatjuozsvykkzpoqdw.supabase.co';
const publishableKey = 'sb_publishable_QSgJJB_LAF_gvJT-caLPXA_tqnMBt-H';

const searchResponse = await fetch(supabase + '/functions/v1/cookbook-ai', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', apikey: publishableKey, Origin: origin },
  body: JSON.stringify({ route: '/api/search', payload: { query: 'UK Food Standards Agency food safety guidance' } }),
  signal: AbortSignal.timeout(25000),
});
const search = await searchResponse.json().catch(() => ({}));
if (!searchResponse.ok || search.mode !== 'keyless-web-search' || !Array.isArray(search.results) || !search.results.some(item => item?.url)) {
  throw new Error('Keyless live web search failed: HTTP ' + searchResponse.status + ' ' + (search.error || 'No citable results returned.'));
}
console.log('Free keyless web search returned ' + search.results.length + ' current result(s).');

const messages = [{ role: 'user', content: 'Reply with a short greeting and include the words FREE_AI_OK.' }];
const providers = [
  {
    name: 'Vexa',
    run: async () => {
      const response = await fetch('https://vexa-ai.pages.dev/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify({ model: 'vexa', messages }),
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const cors = response.headers.get('access-control-allow-origin');
      if (cors !== '*' && cors !== origin) throw new Error('Browser CORS access is not allowed.');
      const raw = await response.text();
      const chunks = raw.split(/\\r?\\n/).filter(line => line.startsWith('data:') && !line.includes('[DONE]')).map(line => {
        try {
          const data = JSON.parse(line.slice(5).trim());
          return data?.choices?.[0]?.delta?.content || data?.choices?.[0]?.message?.content || '';
        } catch { return ''; }
      });
      const answer = chunks.join('').trim();
      if (!answer) throw new Error('No text reply was returned.');
      return answer;
    },
  },
  {
    name: 'Kilo free model router',
    run: async () => {
      const response = await fetch('https://api.kilo.ai/api/gateway/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ model: 'kilo-auto/free', messages, temperature: 0, max_tokens: 64, stream: false }),
        signal: AbortSignal.timeout(20000),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error('HTTP ' + response.status + ' ' + (data?.error?.message || ''));
      const cors = response.headers.get('access-control-allow-origin');
      if (cors !== '*' && cors !== origin) throw new Error('Browser CORS access is not allowed.');
      const answer = data?.choices?.[0]?.message?.content;
      if (typeof answer !== 'string' || !answer.trim()) throw new Error('No text reply was returned.');
      return answer.trim();
    },
  },
];

const failures = [];
for (const provider of providers) {
  try {
    const answer = await provider.run();
    console.log(provider.name + ' returned a browser-accessible free AI reply: ' + answer.slice(0, 140));
    process.exit(0);
  } catch (error) {
    failures.push(provider.name + ': ' + String(error?.message || error));
  }
}
throw new Error('Neither free browser-accessible AI fallback passed. ' + failures.join(' | '));
