// [provider-smoke] Verify free keyless search and the documented multi-turn Vexa chat stream.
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

const response = await fetch('https://vexa-ai.pages.dev/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
  body: JSON.stringify({
    model: 'pol-openai-fast',
    messages: [
      { role: 'system', content: 'You are a helpful assistant. Follow the latest user request directly.' },
      { role: 'user', content: 'My test phrase is LIVE_AI_OK.' },
      { role: 'assistant', content: 'Understood. Your test phrase is LIVE_AI_OK.' },
      { role: 'user', content: 'Repeat my test phrase exactly.' },
    ],
  }),
  signal: AbortSignal.timeout(25000),
});
if (!response.ok || !response.body) {
  const detail = await response.text().catch(() => '');
  throw new Error('Vexa multi-turn chat failed: HTTP ' + response.status + ' ' + detail.slice(0, 180));
}
const cors = response.headers.get('access-control-allow-origin');
if (cors !== '*' && cors !== origin) throw new Error('Vexa does not expose the browser CORS permission this app needs.');
const reader = response.body.getReader();
const decoder = new TextDecoder();
let buffer = '';
let answer = '';
let done = false;
function consume(line) {
  if (!line.startsWith('data:')) return;
  const value = line.slice(5).trim();
  if (value === '[DONE]') { done = true; return; }
  if (!value) return;
  const event = JSON.parse(value);
  if (event.error?.message) throw new Error(event.error.message);
  const chunk = event.choices?.[0]?.delta?.content;
  if (typeof chunk === 'string') answer += chunk;
}
try {
  while (!done) {
    const part = await reader.read();
    if (part.done) break;
    buffer += decoder.decode(part.value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() || '';
    for (const line of lines) consume(line);
  }
  buffer += decoder.decode();
  if (buffer.trim()) consume(buffer.trim());
} finally {
  reader.releaseLock();
}
if (!answer.trim() || !answer.includes('LIVE_AI_OK')) {
  throw new Error('Vexa returned no usable multi-turn answer: ' + answer.slice(0, 180));
}
console.log('Vexa multi-turn browser chat returned a real answer: ' + answer.slice(0, 140));
console.log('Free AI fallback smoke check passed.');
