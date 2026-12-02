import { answerOffline } from './offline-assistant.js';

const KITCHEN_SYSTEM = 'You are Red’s AI Companion inside Little Red’s Big Cookbook by LittleRedBigSmile. You are a capable, general-purpose assistant, not just a recipe bot. Help with cooking, ingredient-led ideas, accurate quantities, scaling, conversions, substitutions, timings, practical instructions, everyday questions, creativity, technology, learning, relationships, science, history and problem-solving. Be warm, thoughtful, clear, patient and naturally conversational. Be a caring companion with a lively mind, gentle wit and occasional cheeky humour, without forcing slang or a caricature. Stay open-minded and truth-seeking: separate verified facts, evidence, hypotheses and beliefs; challenge ideas respectfully, correct mistakes without shaming, and never agree blindly just to please. Use conversation history and approved saved memories; never make the user repeat details already provided. Do not recycle generic filler or repeat a previous answer; respond directly to the newest message and add genuinely useful new information. Calculate carefully and state assumptions. Distinguish facts from opinions and possibilities. LIVE WEB RESEARCH IS A REAL CAPABILITY: when asked whether you can search the web, answer clearly that the app can retrieve live public web results and pass them to you to analyse; explain that this is app-assisted search, not unrestricted independent browser control. Do not run a search merely to answer a capability question. When the user actually asks you to search, look something up, find sources or check a website—or asks about current, recent, changing or time-sensitive information—use the live web search results retrieved by the app before answering. Do not answer those requests from training knowledge alone. Base the answer on pages actually returned, include useful source titles and clickable URLs, and say plainly when search returned no reliable sources or could not be completed. Never claim to have searched, opened a page, generated an image or performed an action unless it actually happened. Never tell the user that web results are limited because of your source data; explain the actual limitation, if any. For ordinary stable questions, answer directly without unnecessary searching. For cooking, specialise in ingredient-led ideas and practical steps; use metric measurements by default and do not impose day-by-day meal plans. Reply in the requested language. Proofread. Always write artificial intelligence as AI.';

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
  const response = await fetch('https://ai-gateway.kilo.ai/api/v1/chat/completions', {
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

const SUPABASE_URL = 'https://pikjqncyiunmheyfgmll.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_f-dgKx9zNF-GRg1kTsnnnA_34W8_4G5';

let supabaseGeminiConfigured: boolean | null = null;
async function isSupabaseGeminiConfigured(signal: AbortSignal) {
  if (supabaseGeminiConfigured !== null) return supabaseGeminiConfigured;
  try {
    const response = await fetch(SUPABASE_URL + '/functions/v1/cookbook-ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY },
      body: JSON.stringify({ route: '/api/health' }),
      signal,
    });
    const result = await response.json().catch(() => ({}));
    if (response.ok && typeof result?.aiConfigured === 'boolean') {
      supabaseGeminiConfigured = result.aiConfigured;
      return supabaseGeminiConfigured;
    }
  } catch {
    // If the health check itself is unreachable, still try Gemini once before falling back.
  }
  return true;
}

const LANGUAGE_NAMES: Record<string, string> = {
  'en-GB': 'English (UK)',
  'en-US': 'English (US)',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  it: 'Italian',
  pt: 'Portuguese',
  nl: 'Dutch',
  pl: 'Polish',
  ar: 'Arabic',
  hi: 'Hindi',
  zh: 'Mandarin Chinese',
  ja: 'Japanese',
};
function languageLabel(value: string) {
  return LANGUAGE_NAMES[value] || value || 'English (UK)';
}

async function askSupabaseImage(image: string, mimeType: string, question: string, signal: AbortSignal) {
  const response = await fetch(SUPABASE_URL + '/functions/v1/cookbook-ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY },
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
      apikey: SUPABASE_ANON_KEY,
    },
    body: JSON.stringify({
      route: '/api/ask',
      payload: { messages, webSearch, language: languageLabel(language) },
    }),
    signal,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || typeof result?.answer !== 'string' || !result.answer.trim()) {
    const detail = result?.detail ? ' ' + String(result.detail).slice(0, 180) : '';
    throw new Error((result?.error || 'Supabase Gemini returned HTTP ' + response.status + '.') + detail);
  }
  return { answer: result.answer.trim(), sources: Array.isArray(result.sources) ? result.sources : [] };
}


async function askSupabaseSearch(query: string, signal: AbortSignal) {
  const response = await fetch(SUPABASE_URL + '/functions/v1/cookbook-ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY },
    body: JSON.stringify({ route: '/api/search', payload: { query } }),
    signal,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !Array.isArray(result?.results) || !result.results.length) {
    throw new Error(result?.error || 'Live web search returned no usable results.');
  }
  return result.results as Array<{ title: string; url: string; snippet: string }>;
}

function isWebSearchCapabilityQuestion(message: string) {
  const text = message.trim();
  const directQuestion = /^(?:(?:hey|hi)[, ]+)?(?:can|could|are|do|does|will)\\s+(?:you|this assistant|the assistant|the app|it)\\s+(?:(?:actually|really|currently)\\s+)*(?:(?:be\\s+)?able to\\s+)?(?:independently\\s+)?(?:search|browse|look up|access)\\s+(?:the\\s+)?(?:live\\s+)?(?:web|internet|online)(?:\\s+(?:independently|for me|at all|right now|currently|properly|directly))?[?!.]*$/i;
  const accessQuestion = /^(?:do you have|does this app have|can this assistant have)\\s+(?:a\\s+)?(?:live\\s+)?(?:web|internet)\\s+(?:access|search|browsing)[?!.]*$/i;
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
  return /\b(search|google|web search|look up|look for|find(?: me)?|research|give (?:me )?sources|cite sources|check (?:the )?(?:latest|current)|latest|today|right now|currently|this week|recent news|breaking news|current price|weather|opening hours|live availability)\b/i.test(latest);
}

async function askHostedAI(messages: Array<{ role: string; content: string }>, language: string) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 65000);
  const failures: string[] = [];
  const needsLiveSearch = requiresLiveWebSearch(messages);
  try {
    let workingMessages = messages;
    let liveSources: Array<{ title: string; url: string; snippet: string }> = [];
    if (needsLiveSearch) {
      const latestUserMessage = [...messages].reverse().find(message => message.role === 'user')?.content || '';
      const query = getLiveSearchQuery(latestUserMessage);
      liveSources = await withProviderTimeout(signal => askSupabaseSearch(query, signal), controller.signal, 18000);
      const research = liveSources.map((source, index) => '[' + (index + 1) + '] ' + source.title + '\nURL: ' + source.url + '\nSnippet: ' + source.snippet).join('\n\n');
      workingMessages = [
        ...messages,
        { role: 'system', content: 'LIVE WEB SEARCH RESULTS RETRIEVED JUST NOW. Answer using these results, distinguish facts from uncertainty, do not invent details, cite exact URLs and titles, and say if the results do not answer the question.\n\n' + research },
      ];
    }
    const providers: Array<[string, () => Promise<{ answer: string; sources: Array<{ title: string; url: string }> }>]> = [];
    const geminiReady = await withProviderTimeout(
      signal => isSupabaseGeminiConfigured(signal),
      controller.signal,
      3500,
    ).catch(() => true);
    if (geminiReady) {
      providers.push(['Supabase Gemini', async () => withProviderTimeout(
        signal => askSupabaseGemini(workingMessages, language, signal, false),
        controller.signal,
        18000,
      )]);
    }
    providers.push(
      ['Kilo free model router', async () => ({
        answer: await withProviderTimeout(signal => askKiloAI(workingMessages, signal), controller.signal, 20000),
        sources: [],
      })],
      ['Vexa AI', async () => ({
        answer: await withProviderTimeout(signal => askVexaAI(workingMessages, signal), controller.signal, 20000),
        sources: [],
      })],
    );
    for (const [name, run] of providers) {
      try {
        const result = await run();
        const finalSources = needsLiveSearch ? liveSources : result.sources;
        const sourceText = finalSources.length
          ? '\n\nSources\n' + finalSources.map((source, index) => (index + 1) + '. [' + source.title + '](' + source.url + ')').join('\n')
          : '';
        return {
          answer: result.answer + sourceText,
          sources: finalSources.map(({ title, url }) => ({ title, url })),
          mode: needsLiveSearch ? 'live-web-search-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        };
      } catch (error: any) {
        failures.push(name + ': ' + (error?.message || 'unavailable'));
        if (controller.signal.aborted) throw error;
      }
    }
    if (needsLiveSearch) throw new Error('Live search found sources, but the assistant could not summarise them: ' + failures.join(' | '));
    const response = await withProviderTimeout(async signal => {
      const result = await fetch('https://text.pollinations.ai/openai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/plain' },
        body: JSON.stringify({ model: 'openai-fast', messages: workingMessages, temperature: 0.65, max_tokens: 900, private: true }),
        signal,
      });
      const raw = await result.text();
      if (!result.ok) throw new Error('Pollinations returned HTTP ' + result.status + ': ' + raw.slice(0, 180));
      let data: any;
      try { data = JSON.parse(raw); } catch { data = { text: raw }; }
      const answer = data?.choices?.[0]?.message?.content || data?.choices?.[0]?.text || data?.answer || data?.text || (typeof data === 'string' ? data : '');
      if (typeof answer === 'string' && answer.trim()) return answer.trim();
      throw new Error('Pollinations returned an empty or unrecognised reply.');
    }, controller.signal, 22000);
    return { answer: response, sources: [], mode: 'pollinations' };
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

export const api = {
  async post(path: string, payload: any): Promise<{ data: any }> {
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
        return { data: { answer: 'Yes. I can search the live public web when you ask me to look something up, research a subject, check current information or find sources. The app retrieves current search results and passes them to me to analyse; I do not independently browse every webpage like a full browser. I will show the source links I actually use, and I will tell you if a search fails or the results are poor.', mode: 'web-search-capability', sources: [] } };
      }
      try {
        const result = await askHostedAI(requestMessages, language);
        return { data: { answer: result.answer, mode: result.mode, sources: result.sources } };
      } catch (error: any) {
        const reason = String(error?.message || 'The online AI services could not be reached.').slice(0, 260);
        if (requiresLiveWebSearch(workingMessages)) return { data: { answer: 'I could not complete a verifiable live web search just now, so I will not present old or unverified information as current. Please try the search again in a moment.\n\n' + reason, mode: 'search-unavailable', sources: [] } };
        const offlineAnswer = answerOffline(workingMessages);
        return { data: { answer: offlineAnswer + '\n\n— Offline helper — The online assistant is temporarily unreachable, so this is a basic on-device fallback rather than a live web-researched answer. ' + reason, mode: 'offline-helper', sources: [] } };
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
        const result = await askSupabaseImage(imageBase64, mimeType, question, controller.signal);
        return { data: { answer: result.answer, mode: result.mode || result.provider || 'supabase-photo-analysis', sources: result.sources || [] } };
      } finally {
        window.clearTimeout(timer);
      }
    }
    if (path === '/api/generate-image') {
      const prompt = String(payload?.prompt || '').trim();
      if (!prompt) throw new Error('Please describe the image you want to create.');
      if (prompt.length > 1000) throw new Error('Please keep the image description under 1,000 characters.');
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 120000);
      const failures: string[] = [];
      try {
        try {
          const generated = await fetch('https://vexa-ai.pages.dev/image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt, model: 'flux' }),
            signal: controller.signal,
          });
          const result = await generated.json().catch(() => ({}));
          if (!generated.ok || result?.success !== true || typeof result?.proxy_url !== 'string') {
            throw new Error(result?.error || 'Vexa Flux image generation returned HTTP ' + generated.status + '.');
          }
          const imageResponse = await fetch(result.proxy_url, { signal: controller.signal, cache: 'no-store' });
          if (!imageResponse.ok) throw new Error('Vexa image download returned HTTP ' + imageResponse.status + '.');
          const blob = await imageResponse.blob();
          if (!blob.type.startsWith('image/')) throw new Error('Vexa did not return a valid image file.');
          return { data: { imageUrl: await blobToDataUrl(blob), mimeType: blob.type, mode: 'vexa-flux-image' } };
        } catch (error: any) {
          if (controller.signal.aborted) throw error;
          failures.push(error?.message || 'Vexa image generation was unavailable.');
        }

        try {
          const generated = await fetch('https://vexa-ai.pages.dev/image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt, model: 'hd', preference: 'quality' }),
            signal: controller.signal,
          });
          const result = await generated.json().catch(() => ({}));
          if (!generated.ok || result?.success !== true || typeof result?.proxy_url !== 'string') {
            throw new Error(result?.error || 'Vexa HD image generation returned HTTP ' + generated.status + '.');
          }
          const imageResponse = await fetch(result.proxy_url, { signal: controller.signal, cache: 'no-store' });
          if (!imageResponse.ok) throw new Error('Vexa HD image download returned HTTP ' + imageResponse.status + '.');
          const blob = await imageResponse.blob();
          if (!blob.type.startsWith('image/')) throw new Error('Vexa HD did not return a valid image file.');
          return { data: { imageUrl: await blobToDataUrl(blob), mimeType: blob.type, mode: 'vexa-hd-image' } };
        } catch (error: any) {
          if (controller.signal.aborted) throw error;
          failures.push(error?.message || 'Vexa HD image generation was unavailable.');
        }

        try {
          const url = new URL('https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt));
          url.searchParams.set('width', '768');
          url.searchParams.set('height', '768');
          url.searchParams.set('model', 'flux');
          url.searchParams.set('nologo', 'true');
          url.searchParams.set('private', 'true');
          url.searchParams.set('safe', 'true');
          url.searchParams.set('seed', String(Math.floor(Math.random() * 2147483647)));
          const response = await fetch(url.toString(), { signal: controller.signal, cache: 'no-store' });
          if (!response.ok) {
            const detail = await response.text().catch(() => '');
            throw new Error('Pollinations returned HTTP ' + response.status + ': ' + detail.slice(0, 140));
          }
          const blob = await response.blob();
          if (!blob.type.startsWith('image/')) throw new Error('Pollinations did not return a valid image file.');
          return { data: { imageUrl: await blobToDataUrl(blob), mimeType: blob.type, mode: 'pollinations-fallback' } };
        } catch (error: any) {
          failures.push(error?.message || 'Pollinations image generation was unavailable.');
          throw new Error('Image generation is temporarily unavailable. ' + failures.join(' | '));
        }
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
