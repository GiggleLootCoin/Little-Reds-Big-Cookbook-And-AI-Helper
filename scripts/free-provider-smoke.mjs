// [tts-smoke] A separate one-sentence neural-voice probe is gated to an explicit one-off run.
// [provider-smoke] This probe uses only no-key free endpoints and a generic test prompt.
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
      const response = await fetch('https://vexa-ai.pages.dev/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ model: 'vexa', prompt: 'Reply with a short greeting and include the words FREE_AI_OK.' }),
        signal: AbortSignal.timeout(15000),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data?.success !== true || typeof data?.response !== 'string' || !data.response.trim()) {
        throw new Error('HTTP ' + response.status + ' ' + (data?.error || 'No text reply was returned.'));
      }
      const cors = response.headers.get('access-control-allow-origin');
      if (cors !== '*' && cors !== origin) throw new Error('Browser CORS access is not allowed.');
      return data.response.trim();
    },
  },
  {
    name: 'Kilo free model router',
    run: async () => {
      const response = await fetch('https://ai-gateway.kilo.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ model: 'kilo-auto/free', messages, temperature: 0, max_tokens: 64, stream: false }),
        signal: AbortSignal.timeout(30000),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error('HTTP ' + response.status + ' ' + (data?.error?.message || ''));
      const cors = response.headers.get('access-control-allow-origin');
      if (cors !== '*' && cors !== origin) throw new Error('Browser CORS access is not allowed.');
      const rawAnswer = data?.choices?.[0]?.message?.content;
      const answer = typeof rawAnswer === 'string'
        ? rawAnswer
        : Array.isArray(rawAnswer)
          ? rawAnswer.map(part => typeof part === 'string' ? part : typeof part?.text === 'string' ? part.text : '').join('')
          : String(data?.choices?.[0]?.text || data?.answer || data?.output_text || '');
      if (!answer.trim()) throw new Error('No text reply was returned. Response: ' + JSON.stringify(data).slice(0, 300));
      return answer.trim();
    },
  },
];

const failures = [];
let passed = 0;
for (const provider of providers) {
  try {
    const answer = await provider.run();
    passed += 1;
    console.log(provider.name + ' returned a browser-accessible free AI reply: ' + answer.slice(0, 140));
  } catch (error) {
    const detail = provider.name + ': ' + String(error?.message || error);
    failures.push(detail);
    console.warn(detail);
  }
}
if (passed === 0) throw new Error('Neither free browser-accessible AI fallback passed. ' + failures.join(' | '));
console.log('Free AI fallback smoke check: ' + passed + ' provider(s) passed.');
