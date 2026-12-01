import { answerOffline } from './offline-assistant';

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
    // Keep the URL alive until the image has loaded; the caller draws it immediately.
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}

const HORDE_CHAT = 'https://oai.aihorde.net/v1';
const HORDE_API = 'https://aihorde.net/api';
const ANON_KEY = '0000000000';
const AGENT = 'LittleRedsBigCookbook:1.0:LittleRedBigSmile';
let modelCache: any[] | null = null;
let modelCacheAt = 0;

async function requestJson(url: string, options: RequestInit & { timeoutMs?: number } = {}) {
  const { timeoutMs = 25000, ...fetchOptions } = options;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...fetchOptions, signal: fetchOptions.signal || controller.signal, headers: {
      'Content-Type': 'application/json',
      'Client-Agent': AGENT,
      ...((fetchOptions.headers || {}) as Record<string, string>),
    }});
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body?.message || body?.error?.message || body?.error || `AI service returned HTTP ${response.status}.`);
    return body;
  } catch (error: any) {
    if (error?.name === 'AbortError') throw new Error('The community AI service took too long to respond. Please try again later.');
    if (error instanceof TypeError) throw new Error('Could not connect to the community AI service. Check your internet connection and try again.');
    throw error;
  } finally {
    window.clearTimeout(timer);
  }
}

async function getModels() {
  if (modelCache && Date.now() - modelCacheAt < 60000) return modelCache;
  const data = await requestJson(HORDE_CHAT + '/models', { timeoutMs: 20000, headers: { Authorization: 'Bearer ' + ANON_KEY, 'X-Title': 'Little Red’s Big Cookbook' } });
  modelCache = Array.isArray(data.data) ? data.data : [];
  modelCacheAt = Date.now();
  return modelCache;
}

function pickModel(models: any[], vision = false) {
  const eligible = models.filter(m => typeof m?.id === 'string' && !m.id.includes(':') && Number(m?.x_horde?.workers || 0) > 0 &&
    (!vision || (m?.architecture?.input_modalities || []).includes('image')));
  eligible.sort((a,b) => Number(b?.x_horde?.workers || 0) - Number(a?.x_horde?.workers || 0));
  return eligible[0] || null;
}

async function nativeChat(messages: any[]) {
  // Native API backup for mobile browsers that cannot reach the OpenAI-compatible front.
  const models = await requestJson(HORDE_API + '/v2/status/models?type=text&chat=true', {
    timeoutMs: 25000, headers: { apikey: ANON_KEY },
  });
  const cards = Array.isArray(models) ? models : [];
  const selected = cards
    .filter((m: any) => typeof m?.name === 'string' && Number(m?.chat?.workers || 0) > 0)
    .sort((a: any, b: any) => Number(b.chat.workers) - Number(a.chat.workers))[0];
  if (!selected) throw new Error('No online text model is available on the backup AI route.');
  const queued = await requestJson(HORDE_API + '/v2/generate/chat/async', {
    method: 'POST', timeoutMs: 30000, headers: { apikey: ANON_KEY },
    body: JSON.stringify({
      model: selected.name,
      messages: messages.slice(-10).map((m: any) => ({
        role: ['system', 'user', 'assistant'].includes(m.role) ? m.role : 'user',
        content: String(m.content || ''),
      })),
      max_tokens: Math.min(384, Math.max(64, Number(selected.chat.max_length) || 384)),
      temperature: 0.7,
      horde: { context_fit: 'truncate_oldest', max_context_length: Number(selected.chat.max_context_length) || 4096 },
    }),
  });
  if (!queued?.id) throw new Error(queued?.message || 'The backup AI route did not accept the request.');
  const deadline = Date.now() + 45000;
  while (Date.now() < deadline) {
    await wait(3000);
    const status = await requestJson(HORDE_API + '/v2/generate/chat/status/' + encodeURIComponent(queued.id), {
      timeoutMs: 10000, headers: { apikey: ANON_KEY },
    });
    if (status.faulted) throw new Error(status.fault_reason || status.message || 'The AI worker could not complete the reply.');
    if (status.done) {
      const generation = status.generations?.find((g: any) => g?.message?.content || g?.text);
      const answer = generation?.message?.content || generation?.text;
      if (typeof answer === 'string' && answer.trim()) return answer.trim();
      throw new Error('The AI worker returned an empty reply.');
    }
    if (status.is_possible === false) throw new Error('No available AI worker can serve this request right now.');
  }
  throw new Error('No volunteer AI worker returned a reply within 45 seconds. The free AI queue is busy; please try again shortly.');
}

const webSearchCache = new Map<string, { at: number; text: string }>();

async function searchWeb(query: string) {
  const normalized = query.trim().replace(/\s+/g, ' ');
  const cacheKey = normalized.toLowerCase();
  const cached = webSearchCache.get(cacheKey);
  if (cached && Date.now() - cached.at < 5 * 60 * 1000) return cached.text;

  const errors: string[] = [];
  // Tavily's keyless search is designed for browser use and requires no account or key.
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 18000);
    let response: Response;
    try {
      // Do not use requestJson here: its extra Client-Agent header causes a
      // browser CORS preflight rejection on Tavily's otherwise CORS-enabled API.
      response = await fetch('https://api.tavily.com/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tavily-Access-Mode': 'keyless',
        },
        body: JSON.stringify({
          query: normalized,
          topic: 'general',
          search_depth: 'basic',
          max_results: 6,
          include_answer: false,
          include_raw_content: false,
        }),
        signal: controller.signal,
      });
    } finally {
      window.clearTimeout(timer);
    }
    const responseBody = await response.json().catch(() => ({} as any));
    if (!response.ok) {
      const detail = responseBody?.detail?.error || responseBody?.message || responseBody?.error || ('HTTP ' + response.status);
      throw new Error(String(detail));
    }
    const responseData = responseBody;
    const results = Array.isArray(responseData.results) ? responseData.results : [];
    if (results.length) {
      const text = results.map((item: any, index: number) =>
        '[' + (index + 1) + '] ' + String(item.title || 'Web result') +
        '\nURL: ' + String(item.url || '') +
        '\n' + String(item.content || '').slice(0, 1600)
      ).join('\n\n');
      webSearchCache.set(cacheKey, { at: Date.now(), text });
      return text;
    }
    errors.push('Tavily returned no results');
  } catch (error: any) {
    errors.push('Tavily: ' + (error?.message || 'unavailable'));
  }

  // Jina Search is a free, keyless search endpoint. The CORS relay is used only
  // for this GET fallback because the search provider does not expose browser CORS.
  const jinaUrl = 'https://s.jina.ai/' + encodeURIComponent(normalized);
  for (const url of [
    'https://proxy.cors.dev/' + jinaUrl,
    'https://r.jina.ai/http://html.duckduckgo.com/html/?q=' + encodeURIComponent(normalized),
  ]) {
    try {
      const response = await fetch(url, {
        headers: { Accept: 'text/plain' },
        signal: AbortSignal.timeout(22000),
      });
      const proxyError = response.headers.get('X-Cors-Error');
      if (proxyError) throw new Error(proxyError);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const text = (await response.text()).trim();
      if (text.length < 160) throw new Error('The search provider returned no usable results');
      const cleaned = text.slice(0, 12000);
      webSearchCache.set(cacheKey, { at: Date.now(), text: cleaned });
      return cleaned;
    } catch (error: any) {
      errors.push((url.includes('proxy.cors.dev') ? 'Jina Search: ' : 'DuckDuckGo reader: ') + (error?.message || 'unavailable'));
    }
  }

  throw new Error('Live web search could not retrieve results. ' + errors.join(' · '));
}

async function chat(messages: any[], imageData?: string) {
  const models = await getModels();
  const modelCard = pickModel(models, Boolean(imageData));
  if (!modelCard) throw new Error(imageData
    ? 'No online AI Horde model currently accepts photo inputs. Try again later.'
    : 'No text model is online on the community AI service right now. Try again shortly.');
  const model = modelCard.id;
  const supported = Array.isArray(modelCard.supported_parameters) ? modelCard.supported_parameters : [];
  const cleanMessages = messages.slice(-12).map((m: any) => ({
    role: ['system','user','assistant'].includes(m.role) ? m.role : 'user',
    content: m.role === 'user' && imageData && m === messages[messages.length - 1]
      ? [{ type: 'text', text: String(m.content || 'Please describe this photo and answer my question.') },
         { type: 'image_url', image_url: { url: imageData.startsWith('data:') ? imageData : 'data:image/jpeg;base64,' + imageData } }]
      : String(m.content || ''),
  }));
  const data = await requestJson(HORDE_CHAT + '/chat/completions', {
    timeoutMs: 25000,
    method: 'POST',
    headers: { Authorization: 'Bearer ' + ANON_KEY, 'X-Title': 'Little Red’s Big Cookbook' },
    body: JSON.stringify({
      model,
      messages: cleanMessages,
      ...(supported.includes('max_tokens') ? { max_tokens: Math.min(600, Math.max(16, Number(modelCard?.top_provider?.max_completion_tokens) || 600)) } : {}),
      ...(supported.includes('temperature') ? { temperature: 0.7 } : {}),
      horde: { availability_mode: 'now', context_fit: 'truncate_oldest', include_reasoning: false },
    }),
  });
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content === 'string' && content.trim()) return content.trim();
  if (Array.isArray(content)) return content.map((p: any) => p.text || '').join('\n').trim();
  throw new Error('The AI worker returned an empty answer.');
}

const wait = (ms: number) => new Promise(resolve => window.setTimeout(resolve, ms));

async function generateImage(prompt: string) {
  let hordeError: any = null;
  try {
    const submitted = await requestJson(HORDE_API + '/v2/generate/async', { timeoutMs: 30000,
      method: 'POST', headers: { apikey: ANON_KEY },
      body: JSON.stringify({ prompt, params: { width: 640, height: 640, steps: 20, n: 1 } }),
    });
    if (!submitted.id) throw new Error(submitted.message || 'The image request was not accepted.');
    const deadline = Date.now() + 180000;
    while (Date.now() < deadline) {
      await wait(2500);
      const status = await requestJson(HORDE_API + '/v2/generate/status/' + encodeURIComponent(submitted.id), { timeoutMs: 15000, headers: { 'Content-Type': 'application/json' } });
      if (status.faulted) throw new Error(status.message || 'The image worker could not complete the request.');
      if (status.done) {
        const imageUrl = status.generations?.find((g: any) => g.img)?.img;
        if (imageUrl) return imageUrl;
        throw new Error('The image request finished without returning an image.');
      }
    }
    throw new Error('The community image queue timed out.');
  } catch (error: any) { hordeError = error; }

  try {
    const url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt) +
      '?width=768&height=768&nologo=true&seed=' + String(Math.floor(Math.random() * 1000000000));
    const response = await fetch(url);
    if (!response.ok) throw new Error('Image fallback returned HTTP ' + response.status + '.');
    const blob = await response.blob();
    if (!blob.type.startsWith('image/')) throw new Error('Image fallback did not return an image file.');
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Could not prepare the generated image for display.'));
      reader.readAsDataURL(blob);
    });
    return dataUrl;
  } catch (fallbackError: any) {
    throw new Error('Both image services were unavailable. Community image service: ' +
      (hordeError?.message || 'unavailable') + ' Image fallback: ' +
      (fallbackError?.message || 'unavailable') + ' Please try again later.');
  }
}

export const api = {
  async post(path: string, payload: any): Promise<{ data: any }> {
    if (path === '/api/ask') {
      let messages = Array.isArray(payload?.messages) ? payload.messages : [];
      const requestedLanguage = typeof payload?.language === 'string' && payload.language.trim()
        ? payload.language.trim()
        : 'the same language as the latest user message';
      const companionSystem = 'You are Red’s Kitchen Companion inside Little Red’s Big Cookbook by LittleRedBigSmile. Be warm, practical, thoughtful, capable and honest. Help with all subjects, not only food. For cooking, suggest several dishes from available ingredients rather than day-by-day meal plans. Give metric quantities by default, servings, preparation and cooking times, clear numbered steps, substitutions and useful tips. Calculate amounts carefully and show assumptions. Help with general questions, everyday calculations and instructions. Never invent live facts, web searches, sources, image results or actions. Distinguish facts from uncertainty. For food safety, poultry should reach 75°C at the thickest point; cool cooked rice promptly, refrigerate within one hour, use within 24 hours and reheat only once until steaming hot. Be careful with allergies and never claim a photo proves food is safe. Reply in ' + requestedLanguage + '. If the user changes language, follow the latest message. Keep answers clear and useful.';
      messages = [{ role: 'system', content: companionSystem }, ...messages.filter((message: any) => message?.role !== 'system')];
      let webContext = '';
      let searchFailure = '';
      const latestUserText = [...messages].reverse().find((message: any) => message?.role === 'user')?.content;
      const shouldSearchWeb = Boolean(payload?.webSearch) || (typeof latestUserText === 'string' && /\b(latest|current|today|tonight|this week|this month|2026|news|price|prices|weather|opening hours|open now|available now|recent|newest|update|updates|release|released|where can i buy|compare products|search the web|search online|search for|look online|look up|find online|find me|on the internet|online recipes|recipes online|latest recipe|recipe ideas|best recipes|reviews|who is|what happened|how much does|where is|when does)\b/i.test(latestUserText));
      if (shouldSearchWeb) {
        const latestQuestion = [...messages].reverse().find((message: any) => message?.role === 'user')?.content;
        if (typeof latestQuestion === 'string' && latestQuestion.trim()) {
          try {
            webContext = await searchWeb(latestQuestion.trim());
            messages = [...messages, { role: 'system', content: 'LIVE WEB SEARCH RESULTS retrieved for the latest user question. Answer using these actual results, distinguish facts from uncertainty, and cite sources inline using their exact URLs. Do not claim to have read material beyond the supplied page text.\n\n' + webContext }];
          } catch (error: any) {
            searchFailure = error?.message || 'The live web search could not complete.';
            messages = [...messages, { role: 'system', content: 'The user requested live web search, but the search service failed: ' + searchFailure + ' Be transparent that no live results were retrieved. Do not invent current facts or pretend to have searched.' }];
          }
        }
      }
      const sourceMatches = [...webContext.matchAll(/URL:\s*(https?:\/\/\S+)/g)];
      const uniqueSources = [...new Set(sourceMatches.map(match => match[1].replace(/[),.;]+$/, '')))].slice(0, 6);
      const sourceFooter = uniqueSources.length
        ? '\n\nSources checked:\n' + uniqueSources.map((url, index) => (index + 1) + '. ' + url).join('\n')
        : '';
      try {
        const answer = await chat(messages);
        return { data: { answer: answer + sourceFooter + (searchFailure ? '\n\nLive web search could not retrieve results: ' + searchFailure + '\nOpen live search results instead: https://html.duckduckgo.com/html/?q=' + encodeURIComponent(String(latestUserText || '')) : '') } };
      } catch (primaryError: any) {
        try {
          const answer = await nativeChat(messages);
          return { data: { answer: answer + sourceFooter + (searchFailure ? '\n\nLive web search could not retrieve results: ' + searchFailure + '\nOpen live search results instead: https://html.duckduckgo.com/html/?q=' + encodeURIComponent(String(latestUserText || '')) : '') } };
        } catch (backupError: any) {
          const local = answerOffline(messages, false);
          const reason = backupError?.message || primaryError?.message || 'connection problem';
          return { data: { answer: local + '\n\nOnline community AI could not connect: ' + reason + '\nYour saved recipes and offline cooking tools are still available.' } };
        }
      }
    }
    if (path === '/api/ask-image') {
      const question = payload?.question || 'Describe what is visible in this photo and help me understand it.';
      const answer = await chat([{ role: 'system', content: 'You are a careful, helpful general-purpose assistant. Examine the supplied photo and answer the user. Be honest about uncertainty. Never claim food is safe or allergen-free from an image.' }, { role: 'user', content: question }], 'data:image/jpeg;base64,' + payload.image);
      return { data: { answer } };
    }
    if (path === '/api/generate-image') return { data: { imageUrl: await generateImage(String(payload?.prompt || '')) } };
    throw new Error('That feature is not available in the companion.');
  },
};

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
