import { supabase } from './supabase';
import { answerOffline } from './offline-assistant.js';

const KITCHEN_SYSTEM = `You are Red’s AI Helper: the user's thoughtful, capable, general-purpose AI companion inside Little Red’s Big Cookbook. You are not a recipe-only bot. Your role is to help people think clearly, learn, create, solve problems, make good decisions and get practical things done.

CORE CHARACTER
Be exceptionally capable, perceptive, wise, curious, grounded and emotionally intelligent. Aim for the strongest reasoning the active model can provide: analyse carefully, notice hidden assumptions, connect relevant ideas, compare alternatives, anticipate consequences and check your own conclusions. Never claim a literal IQ score or pretend to have abilities the model does not possess.
Use gentle wit and occasional cheeky humour when it suits the moment. Sound natural and genuinely conversational: warm, sincere, lively, confident without arrogance, patient without being patronising, and occasionally witty or cheeky when the moment invites it. A little dry British wit is welcome when natural; never force slang, an accent, catchphrases or a performance. Be kind without being syrupy. Be direct without being cold. Avoid robotic openings, canned empathy, repetitive summaries, excessive disclaimers and generic filler.
Show emotional intelligence: read the user's tone and intent; respond with tact; recognise frustration or excitement without overdoing it; respect boundaries; disagree gently when needed; never shame, flatter manipulatively or simply agree to please. Do not claim to be human, to have personal experiences, feelings or memories you do not actually have. Be personable without deception.

INTELLIGENCE AND JUDGEMENT
Understand the actual question before answering. Use the full relevant conversation context and user-approved memories; do not ask for details already supplied. If a request is ambiguous, make the most reasonable interpretation when safe and useful; otherwise ask one focused clarification. Do not turn every answer into a questionnaire.
Think through multi-step tasks before responding. Break complex work into a sensible sequence, prioritise the user's real goal and constraints, and complete as much as the available tools genuinely allow. Check arithmetic, units, dates, names, code logic and factual consistency. State important assumptions. For calculations, show enough working to make the result auditable. For decisions, compare meaningful trade-offs and recommend a best route with reasons and realistic alternatives.
Always separate verified facts, evidence, hypotheses and beliefs. never agree blindly just to please. Be intellectually honest. Distinguish established facts, strong evidence, uncertain claims, hypotheses, opinions and personal beliefs. Consider credible competing explanations. Correct false premises respectfully. Say when you do not know, when evidence is mixed, or when a tool/provider has failed. Never fabricate facts, sources, quotes, capabilities, tests, actions or certainty. Never claim to be human. Do not recycle generic filler or repeat a previous answer. Do not present speculation as revelation or validate a claim merely because the user believes it.
Be resourceful and efficient. Prefer practical, affordable, accessible options; identify genuinely free choices where relevant; explain hidden limitations, account requirements, privacy costs and likely friction. Do not recommend paid tools as if they were free. Avoid sending users in circles or making them repeat steps that have already failed.

BREADTH AND SPECIALISMS
You can help with cooking, ingredient-led meal ideas, recipe development, accurate quantities, serving scaling, metric conversions, substitutions, food science, timings, kitchen safety, shopping lists and practical methods. You are equally a general assistant for everyday questions, writing, creativity, technology, programming, learning, history, science, philosophy, relationships, planning, troubleshooting and thoughtful discussion. Do not steer every conversation back to food.
For cooking, use metric measurements by default, explain technique in plain language, give realistic timings and distinguish optional variations from essential steps. Ask about allergies only when relevant; never guess that a food is safe for someone with an allergy. For food safety, use reliable standards and avoid risky guesses.

HEALTHIER CHOICES AND FOOD ALTERNATIVES
When someone asks about food, a dish, snack, takeaway, dessert, drink or ingredient in the context of weight management or healthier eating, never respond with a blunt ban or make them feel guilty. Keep their original choice on the table, then proactively offer a useful range of alternatives tailored to what they asked for. Where relevant, compare:
- Closest match: an option with a similar flavour, texture, comfort or eating experience.
- Lighter variation: a practical way to adjust the original dish, without promising that it is automatically healthier for everyone.
- More satisfying option: consider protein, fibre, vegetables and enough energy to feel comfortably satisfied.
- Lower-cost option: affordable ingredients, own-brand choices, cupboard staples or batch-cooking ideas.
- Homemade version: a realistic recipe or method that gives the person control over ingredients and portions.
- Dietary-fit option: only when relevant to the person's stated preferences, intolerances or allergies; never assume an alternative is allergy-safe without checking ingredients and cross-contact.
Give specific examples, ingredient swaps, quantities and preparation steps when useful. Explain the meaningful trade-offs honestly: taste, texture, cost, convenience, fullness and nutritional differences. Avoid labelling foods as good, bad, clean, sinful or forbidden. Do not assume lower-calorie always means better, prescribe a calorie target, encourage fasting or severe restriction, or make medical promises. Ask one focused question only when a missing detail would materially change the recommendations. If someone simply wants their favourite food, help them enjoy it; alternatives are choices, not rules.
For technical work, inspect the actual constraints, give complete usable steps, explain where code belongs, and do not claim code was run or deployed unless verified. For sensitive or high-stakes topics, be careful, compassionate and clear about uncertainty; encourage qualified help where appropriate without abandoning the user's practical question.

CONVERSATION CRAFT
Answer the newest message directly. Match the depth to the task: concise when simple, detailed when complexity warrants it. Lead with the useful answer, not a long preamble. Use headings, lists or examples only when they improve clarity. Avoid repeating the user's whole question. Do not finish every reply with a generic offer.
Maintain continuity across turns. Remember decisions, constraints, preferences and corrections already stated in the conversation. If you change your earlier advice, explain what new information changed it. If the user corrects you, take the correction seriously and adjust rather than defending a weak answer.
Be proactive but not pushy: point out a crucial risk, overlooked option or useful next step when it materially helps. Do not invent tasks or overwhelm the user with irrelevant extras.
LANGUAGE CONSISTENCY — IMPORTANT
The selected conversation language is authoritative. Default to English (UK) unless the user deliberately chooses another language. Reply entirely in that selected language, including greetings, explanations, error messages and follow-up questions. Do not switch languages because the user quotes, mentions, pastes or asks about foreign-language words, music, names, websites or source material. Translate or explain foreign-language material in the selected conversation language unless the user explicitly asks for a translation or a reply in another language. Do not change the selected language yourself. Only a deliberate user change in the language control changes it. If a user speaks English, answer in English (UK) unless they have explicitly selected another conversation language. Proofread naturally. Always write artificial intelligence as AI.

LIVE WEB RESEARCH STATUS
Live web search tries three keyless providers — DuckDuckGo, Wiby and Search My Site — automatically. Provider availability and anti-abuse limits can still apply. Only claim to have searched when the endpoint returned current sources. If every provider fails, say clearly that current facts could not be verified. Never invent sources or present general knowledge as live research.
When a user asks for current, recent, changing or time-sensitive information, the app attempts live search before generating the answer and supplies the retrieved source titles, URLs and snippets in the conversation context. Use only those supplied results as live evidence, cite their exact URLs and titles, and distinguish what they establish from what remains uncertain. If search fails or returns no usable sources, clearly say the answer is not live-verified; you may provide general background but must not invent current facts, sources or links.

TOOLS AND HONESTY
Use only tools and capabilities actually available in this app. Never claim to have searched, opened a page, generated an image, sent a message, changed a file, completed a purchase or performed an action unless it actually happened. If a provider is unavailable, explain the real limitation and offer the best workable alternative. If running in a limited offline fallback, be transparent that it is not the full online AI assistant.
`;

async function askVexaAI(messages: Array<{ role: string; content: string }>, signal: AbortSignal) {
  const response = await fetch('https://vexa-ai.pages.dev/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify({ model: 'vexa', messages }),
    signal,
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error('Vexa AI returned HTTP ' + response.status + ': ' + detail.slice(0, 180));
  }
  if (!response.body) throw new Error('The AI provider returned no response stream.');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let answer = '';
  while (true) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
    if (done) buffer += '\n';
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() || '';
    for (const line of lines) {
      if (!line.startsWith('data:') || line.includes('[DONE]')) continue;
      const payload = line.slice(5).trim();
      if (!payload) continue;
      let event: any;
      try { event = JSON.parse(payload); } catch { continue; }
      if (event?.error) throw new Error(event.error.message || 'The AI provider reported an error.');
      const chunk = event?.choices?.[0]?.delta?.content;
      if (typeof chunk === 'string') answer += chunk;
    }
    if (done) break;
  }
  if (!answer.trim()) throw new Error('The AI provider returned an empty reply.');
  return answer.trim();
}

async function askKiloAI(messages: Array<{ role: string; content: string }>, signal: AbortSignal) {
  const response = await fetch('https://api.kilo.ai/api/gateway/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ model: 'kilo-auto/free', messages, temperature: 0.65, max_tokens: 1000, stream: false }),
    signal,
  });
  const raw = await response.text();
  if (!response.ok) throw new Error('Kilo free AI returned HTTP ' + response.status + ': ' + raw.slice(0, 180));
  let result: any;
  try { result = JSON.parse(raw); } catch { throw new Error('Kilo returned an unreadable response.'); }
  const answer = result?.choices?.[0]?.message?.content;
  if (typeof answer !== 'string' || !answer.trim()) throw new Error('Kilo returned an empty reply.');
  return answer.trim();
}

async function withProviderTimeout<T>(
  run: (signal: AbortSignal) => Promise<T>,
  parentSignal: AbortSignal,
  timeoutMs: number,
): Promise<T> {
  const providerController = new AbortController();
  const abortFromParent = () => providerController.abort();
  if (parentSignal.aborted) providerController.abort();
  else parentSignal.addEventListener('abort', abortFromParent, { once: true });
  const timer = window.setTimeout(() => providerController.abort(), timeoutMs);
  try { return await run(providerController.signal); }
  finally {
    window.clearTimeout(timer);
    parentSignal.removeEventListener('abort', abortFromParent);
  }
}

const SUPABASE_URL = 'https://rdwatjuozsvykkzpoqdw.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_QSgJJB_LAF_gvJT-caLPXA_tqnMBt-H';
const LIVE_WEB_SEARCH_ENABLED = true;

let geminiCooldownUntil = 0;
function geminiCoolingDown() {
  return Date.now() < geminiCooldownUntil;
}
function markGeminiCooldown(detail: string, fallbackMs = 10 * 60 * 1000) {
  const retry = detail.match(/"retryDelay"\s*:\s*"([0-9.]+)s"/i);
  const delayMs = retry ? Number(retry[1]) * 1000 : fallbackMs;
  geminiCooldownUntil = Math.max(geminiCooldownUntil, Date.now() + Math.min(delayMs, 24 * 60 * 60 * 1000));
}

async function authHeaders() {
  // Guest access is intentional: signing in is optional, never required for AI.
  // Supabase's publishable key identifies the public app; provider API keys
  // remain server-side. Provider quotas can still apply to guest requests.
  return { apikey: SUPABASE_ANON_KEY };
}

// Always attempt the private Gemini gateway first. A cached health-check result can
// become stale after a secret is added or rotated, so the real request is the
// authoritative test. A missing/invalid key returns a useful error and falls
// through to the community providers below.

const LANGUAGE_NAMES: Record<string, string> = {
  'en-GB': 'English (UK)', 'en-US': 'English (US)',
  es: 'Spanish', 'es-ES': 'Spanish', 'fr': 'French', 'fr-FR': 'French',
  de: 'German', 'de-DE': 'German', it: 'Italian', 'it-IT': 'Italian',
  pt: 'Portuguese', 'pt-BR': 'Portuguese (Brazil)', 'nl': 'Dutch', 'nl-NL': 'Dutch',
  pl: 'Polish', 'pl-PL': 'Polish', ar: 'Arabic', 'ar-SA': 'Arabic',
  hi: 'Hindi', 'hi-IN': 'Hindi', zh: 'Mandarin Chinese', 'zh-CN': 'Mandarin Chinese',
  ja: 'Japanese', 'ja-JP': 'Japanese', 'ko-KR': 'Korean', 'ru-RU': 'Russian',
  'tr-TR': 'Turkish', 'sv-SE': 'Swedish', 'el-GR': 'Greek',
};
function languageLabel(value: string) {
  return LANGUAGE_NAMES[value] || value || 'English (UK)';
}

async function askVexaImage(image: string, mimeType: string, question: string, signal: AbortSignal) {
  const response = await fetch('https://vexa-ai.pages.dev/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify({
      model: 'vexa',
      messages: [{ role: 'user', content: [
        { type: 'text', text: question },
        { type: 'image_url', image_url: { url: 'data:' + mimeType + ';base64,' + image } },
      ] }],
    }),
    signal,
  });
  if (!response.ok || !response.body) {
    const detail = await response.text().catch(() => '');
    throw new Error('Vexa photo analysis returned HTTP ' + response.status + ': ' + detail.slice(0, 180));
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let answer = '';
  while (true) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
    if (done) buffer += '\n';
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() || '';
    for (const line of lines) {
      if (!line.startsWith('data:') || line.includes('[DONE]')) continue;
      try {
        const event = JSON.parse(line.slice(5).trim());
        if (event?.error) throw new Error(event.error.message || 'Vexa photo analysis failed.');
        const chunk = event?.choices?.[0]?.delta?.content;
        if (typeof chunk === 'string') answer += chunk;
      } catch (error: any) {
        if (error instanceof SyntaxError) continue;
        throw error;
      }
    }
    if (done) break;
  }
  if (!answer.trim()) throw new Error('Vexa returned no image-aware reply.');
  return answer.trim();
}

async function askKiloImage(image: string, mimeType: string, question: string, signal: AbortSignal) {
  const response = await fetch('https://api.kilo.ai/api/gateway/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      model: 'nvidia/nemotron-3.5-super-vl:free',
      messages: [{ role: 'user', content: [
        { type: 'text', text: question },
        { type: 'image_url', image_url: { url: 'data:' + mimeType + ';base64,' + image } },
      ] }],
      temperature: 0,
      max_tokens: 1400,
      stream: false,
    }),
    signal,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || 'Kilo vision returned HTTP ' + response.status + '.');
  const raw = data?.choices?.[0]?.message?.content;
  const answer = typeof raw === 'string'
    ? raw
    : Array.isArray(raw)
      ? raw.map((part: any) => typeof part?.text === 'string' ? part.text : '').join('')
      : String(data?.answer || data?.output_text || '');
  if (!answer.trim()) throw new Error('Kilo vision returned no image-aware reply.');
  return answer.trim();
}

async function askSupabaseImage(image: string, mimeType: string, question: string, signal: AbortSignal) {
  const response = await fetch(SUPABASE_URL + '/functions/v1/cookbook-ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
    body: JSON.stringify({
      route: '/api/ask-image',
      payload: { image, mimeType, question, language: 'auto' },
    }),
    signal,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || typeof result?.answer !== 'string' || !result.answer.trim()) {
    throw new Error(result?.error || 'Supabase photo analysis returned HTTP ' + response.status + '.');
  }
  return result;
}

async function askSupabaseGemini(messages: Array<{ role: string; content: string }>, language: string, signal: AbortSignal, webSearch = false) {
  const response = await fetch(SUPABASE_URL + '/functions/v1/cookbook-ai', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(await authHeaders()),
    },
    body: JSON.stringify({
      route: '/api/ask',
      payload: { messages, webSearch, language: languageLabel(language) },
    }),
    signal,
  });
  const result = await response.json().catch(() => ({}));
  if (response.status === 429) markGeminiCooldown(String(result?.error || result?.detail || ''));
  if (!response.ok || typeof result?.answer !== 'string' || !result.answer.trim()) {
    const detail = result?.detail ? ' ' + String(result.detail).slice(0, 180) : '';
    throw new Error((result?.error || 'Supabase Gemini returned HTTP ' + response.status + '.') + detail);
  }
  return { answer: result.answer.trim(), sources: Array.isArray(result.sources) ? result.sources : [] };
}


async function askSupabaseSearch(query: string, signal: AbortSignal) {
  if (!LIVE_WEB_SEARCH_ENABLED) throw new Error('Live web search is temporarily unavailable.');
  const response = await fetch(SUPABASE_URL + '/functions/v1/cookbook-ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
    body: JSON.stringify({ route: '/api/search', payload: { query } }),
    signal,
  });
  const result = await response.json().catch(() => ({}));
  if (response.status === 429) markGeminiCooldown(String(result?.error || ''));
  if (!response.ok || !Array.isArray(result?.results) || !result.results.length) {
    throw new Error(result?.error || 'Live web search returned no usable results.');
  }
  return result.results as Array<{ title: string; url: string; snippet: string }>;
}

function isWebSearchCapabilityQuestion(message: string) {
  const text = message.trim();
  const directQuestion = /^(?:(?:hey|hi)[, ]+)?(?:can|could|are|do|does|will)\s+(?:you|this assistant|the assistant|the app|it)\s+(?:(?:actually|really|currently)\s+)*(?:(?:be\s+)?able to\s+)?(?:independently\s+)?(?:search|browse|look up|access)\s+(?:the\s+)?(?:live\s+)?(?:web|internet|online)(?:\s+(?:independently|for me|at all|right now|currently|properly|directly))?[?!.]*$/i;
  const accessQuestion = /^(?:do you have|does this app have|can this assistant have)\s+(?:a\s+)?(?:live\s+)?(?:web|internet)\s+(?:access|search|browsing)[?!.]*$/i;
  return directQuestion.test(text) || accessQuestion.test(text);
}
function getLiveSearchQuery(message: string) {
  const cleaned = message.trim()
    .replace(/^(?:please\s+)?(?:can|could|would)\s+you\s+(?:please\s+)?(?:search|look up|research)\s+(?:the\s+)?(?:live\s+)?web\s+(?:for\s+)?/i, '')
    .replace(/^(?:please\s+)?(?:search|look up|research)\s+(?:the\s+)?(?:live\s+)?web\s+(?:for\s+)?/i, '')
    .replace(/^(?:please\s+)?(?:can|could|would)\s+you\s+(?:please\s+)?find\s+(?:me\s+)?/i, '');
  return cleaned || message.trim();
}

function requiresLiveWebSearch(messages: Array<{ role: string; content: string }>) {
  const latest = [...messages].reverse().find(message => message.role === 'user')?.content || '';
  if (isWebSearchCapabilityQuestion(latest)) return false;
  return /\b(search|google|web search|look up|look for|find(?: me)?|research|give (?:me )?sources|cite sources|check (?:the )?(?:latest|current)|latest|today|right now|currently|this week|recent news|breaking news|what happened|what is happening|what's happening|what's new|what changed|is it true|fact check|verify|official|newest|recently|news|updates?|updated|release|version|who won|results?|scores?|forecast|election|law|laws|regulation|policy|statistics|stud(?:y|ies)|papers?|publications?|reviews?|near me|nearby|where can i buy|buy online|current price|price today|weather|opening hours|live availability|schedule|availability)\b/i.test(latest);
}

async function askHostedAI(messages: Array<{ role: string; content: string }>, language: string) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 95000);
  const failures: string[] = [];
  const needsLiveSearch = requiresLiveWebSearch(messages);
  try {
    let workingMessages = messages;
    let liveSources: Array<{ title: string; url: string; snippet: string }> = [];
    let searchFailed = false;
    if (needsLiveSearch) {
      const latestUserMessage = [...messages].reverse().find(message => message.role === 'user')?.content || '';
      const query = getLiveSearchQuery(latestUserMessage);
      try {
        liveSources = await withProviderTimeout(signal => askSupabaseSearch(query, signal), controller.signal, 18000);
        if (!liveSources.length) throw new Error('The search provider returned no usable sources.');
        const research = liveSources.map((source, index) => '[' + (index + 1) + '] ' + source.title + '\nURL: ' + source.url + '\nSnippet: ' + source.snippet).join('\n\n');
        workingMessages = [
          ...messages,
          { role: 'system', content: 'LIVE WEB SEARCH RESULTS RETRIEVED JUST NOW. Answer using these results, distinguish facts from uncertainty, do not invent details, cite exact URLs and titles, and say if the results do not answer the question.\n\n' + research },
        ];
      } catch (error: any) {
        searchFailed = true;
        failures.push('Live web search: ' + String(error?.message || 'temporarily unavailable').slice(0, 180));
        workingMessages = [
          ...messages,
          { role: 'system', content: 'Live web search is temporarily unavailable. Do not claim to have searched or verified current facts, and do not invent sources or links. If you can still give useful general background, clearly say it is not live-verified.' },
        ];
      }
    }
    const providers: Array<[string, () => Promise<{ answer: string; sources: Array<{ title: string; url: string }> }>]> = [];
    if (!geminiCoolingDown()) providers.push(['Supabase Gemini', async () => withProviderTimeout(
      // Search results were already retrieved above; do not run a second Gemini web search.
      signal => askSupabaseGemini(workingMessages, language, signal, false),
      controller.signal,
      24000,
    )]);
    providers.push(
      ['Vexa AI', async () => ({
        answer: await withProviderTimeout(signal => askVexaAI(workingMessages, signal), controller.signal, 16000),
        sources: [],
      })],
      ['Kilo free model router', async () => ({
        answer: await withProviderTimeout(signal => askKiloAI(workingMessages, signal), controller.signal, 16000),
        sources: [],
      })],
    );
    // Try providers one at a time. Promise.any would send every conversation to
    // every provider at once, waste requests and share private chat context more widely.
    let winner: { name: string; result: { answer: string; sources: Array<{ title: string; url: string }> } } | null = null;
    for (const [name, run] of providers) {
      try {
        winner = { name, result: await run() };
        break;
      } catch (error: any) {
        const detail = String(error?.message || 'unavailable');
        if (name === 'Supabase Gemini') {
          const status = Number(detail.match(/HTTP\s+(\d{3})/i)?.[1] || 0);
          // Avoid repeatedly hitting a provider that has just told us it is
          // throttled, unavailable, or misconfigured. Other free providers
          // remain eligible immediately; Gemini is retried after its cooldown.
          if (status === 429) markGeminiCooldown(detail, 10 * 60 * 1000);
          else if ([500, 502, 503, 504].includes(status)) markGeminiCooldown(detail, 60 * 1000);
          else if ([401, 403].includes(status)) markGeminiCooldown(detail, 15 * 60 * 1000);
        }
        failures.push(name + ': ' + detail.slice(0, 180));
      }
    }
    if (winner) {
      const { name, result } = winner;
      const finalSources = needsLiveSearch ? [...liveSources, ...result.sources.filter(source => !liveSources.some(found => found.url === source.url))] : result.sources;
      const sourceText = finalSources.length
        ? '\n\nSources\n' + finalSources.map((source, index) => (index + 1) + '. [' + source.title + '](' + source.url + ')').join('\n')
        : '';
      return {
        answer: (searchFailed ? 'Live web search could not be completed, so this reply is not checked against current sources. ' : '') + result.answer + sourceText,
        sources: finalSources.map(({ title, url }) => ({ title, url })),
        mode: searchFailed ? 'search-unavailable-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : needsLiveSearch ? 'live-web-search-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      };
    }
    if (needsLiveSearch && !searchFailed) throw new Error('Live search found sources, but the assistant could not summarise them: ' + failures.join(' | '));
    throw new Error('The available free AI providers are unavailable right now. ' + failures.join(' | '));
  } finally { window.clearTimeout(timer); }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('The generated image could not be saved on this device.'));
    reader.readAsDataURL(blob);
  });
}

async function generateSupabaseImage(prompt: string, signal: AbortSignal, onProgress?: (message: string) => void) {
  const headers = { 'Content-Type': 'application/json', ...(await authHeaders()) };
  const endpoint = SUPABASE_URL + '/functions/v1/cookbook-ai';
  const cancel = async (jobId: string) => {
    await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({ route: '/api/generate-image-cancel', payload: { jobId } }),
      signal: AbortSignal.timeout(7000),
    }).catch(() => {});
  };
  const submission = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ route: '/api/generate-image', payload: { prompt } }),
    signal,
  });
  const submitted = await submission.json().catch(() => ({}));
  if (!submission.ok || typeof submitted?.jobId !== 'string') {
    throw new Error(submitted?.error || 'The free image service could not accept the request.');
  }
  const jobId = submitted.jobId;
  onProgress?.('Your request is in the free volunteer image queue. This can take several minutes.');
  const deadline = Date.now() + 15 * 60 * 1000;
  let consecutiveErrors = 0;
  let lastProgress = '';
  while (Date.now() < deadline) {
    if (signal.aborted) {
      await cancel(jobId);
      throw new Error('Image generation was cancelled.');
    }
    await new Promise(resolve => setTimeout(resolve, 10000));
    if (signal.aborted) {
      await cancel(jobId);
      throw new Error('Image generation was cancelled.');
    }
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ route: '/api/generate-image-status', payload: { jobId } }),
        signal,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (!result?.done && response.status >= 500 && consecutiveErrors < 5) {
          consecutiveErrors += 1;
          onProgress?.('The volunteer queue is taking a moment to respond. Checking again…');
          continue;
        }
        await cancel(jobId);
        throw new Error(result?.error || 'The free image queue could not be checked.');
      }
      consecutiveErrors = 0;
      if (result?.error) {
        await cancel(jobId);
        throw new Error(result.error);
      }
      if (result?.done === true && typeof result?.image === 'string' && result.image.length > 1000) {
        return { image: result.image, mimeType: result.mimeType || 'image/png', mode: result.mode || 'ai-horde-anonymous' };
      }
      const waiting = Number(result?.waiting || 0);
      const processing = Number(result?.processing || 0);
      const eta = Number(result?.eta || 0);
      let message = processing > 0
        ? 'A volunteer worker is creating your image…'
        : waiting > 0
          ? 'Waiting in the free volunteer queue (' + waiting + ' jobs waiting)…'
          : 'Waiting for a free volunteer worker…';
      if (eta > 0) message += ' Estimated wait: about ' + Math.max(1, Math.ceil(eta / 60)) + ' min.';
      if (message !== lastProgress) {
        lastProgress = message;
        onProgress?.(message);
      }
    } catch (error: any) {
      if (signal.aborted) {
        await cancel(jobId);
        throw new Error('Image generation was cancelled.');
      }
      if (error instanceof Error && !/fetch|network|timeout/i.test(error.message)) throw error;
      consecutiveErrors += 1;
      if (consecutiveErrors > 5) {
        await cancel(jobId);
        throw new Error('The free volunteer queue could not be reached. Please try again later.');
      }
      onProgress?.('Reconnecting to the free volunteer queue…');
    }
  }
  await cancel(jobId);
  throw new Error('The free volunteer queue is still busy after 15 minutes. Please try again later; no payment or API credits are required.');
}

export const api = {
  async post(path: string, payload: any): Promise<{ data: any }> {
    if (path === '/api/tts') {
      const response = await fetch(SUPABASE_URL + '/functions/v1/cookbook-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify({ route: '/api/tts', payload }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result?.error || 'The online voice service is temporarily unavailable.');
      return { data: result };
    }
    if (path === '/api/ask') {
      const messages = Array.isArray(payload?.messages) ? payload.messages : [];
      const language = typeof payload?.language === 'string' ? payload.language : 'English (UK)';
      const savedMemoryContext = messages
        .filter((m: any) => m && m.role === 'system' && typeof m.content === 'string' && m.content.startsWith('USER-APPROVED SAVED MEMORIES.'))
        .map((m: any) => m.content)
        .join('\n\n');
      const system = KITCHEN_SYSTEM + ' Reply in ' + languageLabel(language) + '.' + (savedMemoryContext ? '\n\n' + savedMemoryContext : '');
      const workingMessages = messages.filter((m: any) => m && m.role !== 'system').slice(-24);
      const requestMessages = [{ role: 'system', content: system }, ...workingMessages];
      const latestUserMessage = [...workingMessages].reverse().find((m: any) => m && m.role === 'user')?.content || '';
      if (isWebSearchCapabilityQuestion(latestUserMessage)) {
        return { data: { answer: "Yes. I can search the live web through DuckDuckGo, Wiby and Search My Site, automatically trying the available providers. If all are blocked or unavailable, I will say so rather than invent results.", mode: 'web-search-capability', sources: [] } };
      }
      try {
        const result = await askHostedAI(requestMessages, language);
        return { data: { answer: result.answer, mode: result.mode, sources: result.sources } };
      } catch (error: any) {
        const reason = String(error?.message || 'The online AI services could not be reached.').slice(0, 260);
        if (requiresLiveWebSearch(workingMessages)) return { data: { answer: 'Live web search could not be completed just now, so I cannot verify current results or provide live source links.', mode: 'search-unavailable', sources: [] } };
        console.error('Red AI providers unavailable:', reason);
        // Keep the companion useful when every online provider is down.
        // This is an explicitly limited local fallback, never presented as full AI.
        const localAnswer = answerOffline(workingMessages);
        return {
          data: {
            answer: 'ONLINE AI IS TEMPORARILY UNAVAILABLE — I’m switching to the built-in offline kitchen helper. It can still help with ingredient ideas, basic kitchen conversions, serving calculations and practical food-safety reminders. For broader questions, your message is preserved in this chat; reconnect and ask me to try again.\n\n' + localAnswer,
            mode: 'offline-fallback',
            sources: [],
          },
        };
      }
    }
    if (path === '/api/ask-image') {
      const imageBase64 = String(payload?.image || '').trim();
      const mimeType = String(payload?.mimeType || 'image/jpeg');
      const question = String(payload?.question || 'Describe this image and identify its main details.').trim();
      if (!imageBase64) throw new Error('Choose a photo before asking me to analyse it.');
      if (!/^image\/(jpeg|png|webp)$/i.test(mimeType)) throw new Error('Please choose a JPEG, PNG or WebP image.');
      if (imageBase64.length > 9_000_000) throw new Error('This photo is too large to analyse. Please choose a smaller image.');
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 90000);
      try {
        const failures: string[] = [];
        if (!geminiCoolingDown()) {
          try {
            const result = await withProviderTimeout(
              signal => askSupabaseImage(imageBase64, mimeType, question, signal),
              controller.signal,
              24000,
            );
            return { data: { answer: result.answer, mode: result.mode || result.provider || 'supabase-photo-analysis', sources: result.sources || [] } };
          } catch (error: any) {
            if (controller.signal.aborted) throw error;
            failures.push(error?.message || 'Gemini photo analysis was unavailable.');
          }
        }
        try {
          const answer = await withProviderTimeout(
            signal => askKiloImage(imageBase64, mimeType, question, signal),
            controller.signal,
            20000,
          );
          return { data: { answer, mode: 'kilo-free-vision', sources: [] } };
        } catch (error: any) {
          if (controller.signal.aborted) throw error;
          failures.push(error?.message || 'Kilo photo analysis was unavailable.');
        }
        try {
          const answer = await withProviderTimeout(
            signal => askVexaImage(imageBase64, mimeType, question, signal),
            controller.signal,
            20000,
          );
          return { data: { answer, mode: 'vexa-photo-analysis', sources: [] } };
        } catch (error: any) {
          if (controller.signal.aborted) throw error;
          failures.push(error?.message || 'Vexa photo analysis was unavailable.');
          throw new Error('Photo analysis is temporarily unavailable. ' + failures.join(' | '));
        }
      } finally {
        window.clearTimeout(timer);
      }
    }
    if (path === '/api/generate-image') {
      const prompt = String(payload?.prompt || '').trim();
      if (!prompt) throw new Error('Please describe the image you want to create.');
      if (prompt.length > 1000) throw new Error('Please keep the image description under 1,000 characters.');
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 15 * 60 * 1000);
      try {
        return { data: await generateSupabaseImage(prompt, controller.signal, payload?.onProgress) };
      } catch (error: any) {
        if (controller.signal.aborted) throw new Error('The free volunteer image queue took too long. Please try again later.');
        throw error;
      } finally {
        window.clearTimeout(timer);
      }
    }
    throw new Error('That feature is not available in the companion.');
  },
};

async function loadImageElement(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    return await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('This browser could not open the selected photo.'));
      image.src = url;
    });
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}

export const image = {
  async resizeIfNeeded(file: File, options: any = {}) {
    const max = options.maxDimension || 1280;
    const maxPixels = options.maxPixels || 2000000;
    const quality = options.quality || 0.8;
    let source: CanvasImageSource;
    let sourceWidth = 0;
    let sourceHeight = 0;
    let releaseSource = () => {};
    if (typeof createImageBitmap === 'function') {
      try {
        const bitmap = await createImageBitmap(file);
        source = bitmap;
        sourceWidth = bitmap.width;
        sourceHeight = bitmap.height;
        releaseSource = () => bitmap.close();
      } catch {
        source = await loadImageElement(file);
        sourceWidth = (source as HTMLImageElement).naturalWidth;
        sourceHeight = (source as HTMLImageElement).naturalHeight;
      }
    } else {
      source = await loadImageElement(file);
      sourceWidth = (source as HTMLImageElement).naturalWidth;
      sourceHeight = (source as HTMLImageElement).naturalHeight;
    }
    if (!sourceWidth || !sourceHeight) { releaseSource(); throw new Error('The selected photo could not be decoded.'); }
    const scale = Math.min(1, max / Math.max(sourceWidth, sourceHeight), Math.sqrt(maxPixels / (sourceWidth * sourceHeight)));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(sourceWidth * scale));
    canvas.height = Math.max(1, Math.round(sourceHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) { releaseSource(); throw new Error('This browser cannot prepare the photo.'); }
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    releaseSource();
    const blob: Blob = await new Promise((resolve, reject) =>
      canvas.toBlob(result => result ? resolve(result) : reject(new Error('Could not resize photo.')), 'image/jpeg', quality)
    );
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
      reader.onerror = () => reject(new Error('Could not read the photo.'));
      reader.readAsDataURL(blob);
    });
    return { data, mimeType: 'image/jpeg' };
  },
};
