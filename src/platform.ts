import { answerOffline } from './offline-assistant';

const HORDE_CHAT = 'https://oai.aihorde.net/v1';
const HORDE_API = 'https://aihorde.net/api';
const ANON_KEY = '0000000000';
const AGENT = 'LittleRedsBigCookbook:1.0:LittleRedBigSmile';
let modelCache: any[] | null = null;
let modelCacheAt = 0;

async function requestJson(url: string, options: RequestInit = {}) {
  const response = await fetch(url, { ...options, headers: {
    'Content-Type': 'application/json',
    'Client-Agent': AGENT,
    ...((options.headers || {}) as Record<string, string>),
  }});
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.message || body?.error?.message || `AI service returned HTTP ${response.status}.`);
  return body;
}

async function getModels() {
  if (modelCache && Date.now() - modelCacheAt < 60000) return modelCache;
  const data = await requestJson(HORDE_CHAT + '/models', { headers: { Authorization: 'Bearer ' + ANON_KEY, 'X-Title': 'Little Red’s Big Cookbook' } });
  modelCache = Array.isArray(data.data) ? data.data : [];
  modelCacheAt = Date.now();
  return modelCache;
}

function pickModel(models: any[], vision = false) {
  const eligible = models.filter(m => Number(m?.x_horde?.workers || 0) > 0 &&
    (!vision || (m?.architecture?.input_modalities || []).includes('image')));
  eligible.sort((a,b) => Number(b?.x_horde?.workers || 0) - Number(a?.x_horde?.workers || 0));
  return eligible[0]?.id;
}

async function chat(messages: any[], imageData?: string) {
  const models = await getModels();
  const model = pickModel(models, Boolean(imageData));
  if (!model) throw new Error(imageData
    ? 'No online AI Horde model currently accepts photo inputs. Try again later.'
    : 'No text model is online on the community AI service right now. Try again shortly.');
  const cleanMessages = messages.slice(-12).map((m: any) => ({
    role: ['system','user','assistant'].includes(m.role) ? m.role : 'user',
    content: m.role === 'user' && imageData && m === messages[messages.length - 1]
      ? [{ type: 'text', text: String(m.content || 'Please describe this photo and answer my question.') },
         { type: 'image_url', image_url: { url: imageData.startsWith('data:') ? imageData : 'data:image/jpeg;base64,' + imageData } }]
      : String(m.content || ''),
  }));
  const data = await requestJson(HORDE_CHAT + '/chat/completions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + ANON_KEY, 'X-Title': 'Little Red’s Big Cookbook' },
    body: JSON.stringify({ model, messages: cleanMessages, max_tokens: 600, temperature: 0.7, horde: { availability_mode: 'wait', context_fit: 'truncate_oldest' } }),
  });
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content === 'string' && content.trim()) return content.trim();
  if (Array.isArray(content)) return content.map((p: any) => p.text || '').join('\n').trim();
  throw new Error('The AI worker returned an empty answer.');
}

const wait = (ms: number) => new Promise(resolve => window.setTimeout(resolve, ms));

async function generateImage(prompt: string) {
  const submitted = await requestJson(HORDE_API + '/v2/generate/async', {
    method: 'POST',
    headers: { apikey: ANON_KEY },
    body: JSON.stringify({ prompt, params: { width: 640, height: 640, steps: 20, n: 1 } }),
  });
  if (!submitted.id) throw new Error(submitted.message || 'The image request was not accepted.');
  const deadline = Date.now() + 240000;
  while (Date.now() < deadline) {
    await wait(2500);
    const status = await requestJson(HORDE_API + '/v2/generate/status/' + encodeURIComponent(submitted.id), { headers: { 'Content-Type': 'application/json' } });
    if (status.faulted) throw new Error(status.message || 'The image worker could not complete the request.');
    if (status.done) {
      const imageUrl = status.generations?.find((g: any) => g.img)?.img;
      if (imageUrl) return imageUrl;
      throw new Error('The image request finished without returning an image.');
    }
  }
  throw new Error('The community image queue is taking too long. Your request may still be processing; please try again later.');
}

export const api = {
  async post(path: string, payload: any): Promise<{ data: any }> {
    if (path === '/api/ask') {
      try { return { data: { answer: await chat(payload?.messages || []) } }; }
      catch (error: any) {
        const local = answerOffline(payload?.messages || [], false);
        return { data: { answer: local + '\n\nCommunity AI is temporarily unavailable: ' + (error?.message || 'connection problem') } };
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
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height), Math.sqrt(maxPixels / (bitmap.width * bitmap.height)));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('This browser cannot prepare the photo.');
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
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
