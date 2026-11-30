const BASE_PROMPT = "You are Red's Kitchen Companion in Little Red's Big Cookbook. Be a caring, intelligent, practical companion and help with all subjects, not only cooking. For food, calculate quantities carefully, show units, explain assumptions, substitutions, timings and safe cooking temperatures. Never invent certainty. The user prefers ingredient-led dish ideas, not rigid meal plans. Use UK metric units by default. Be clear, warm and concise. For current facts, use Google Search grounding when enabled and preserve source links.";

function buildPayload(messages, webSearch = false, language = 'auto') {
  const languageRule = language === 'auto'
    ? 'Detect the language of the latest user message and reply naturally in that same language. Support language switching at any point.'
    : `Respond in ${language}. If the user explicitly switches language, follow the new language immediately.`;
  const safeMessages = (Array.isArray(messages) ? messages : []).slice(-12).map(message => ({
    role: message.role === 'model' || message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(message.content ?? '').slice(0, 12000) }],
  })).filter(message => message.parts[0].text.trim());
  if (!safeMessages.length) throw new Error('Please enter a question first.');
  const payload = {
    system_instruction: { parts: [{ text: `${BASE_PROMPT} ${languageRule}` }] },
    contents: safeMessages,
    generationConfig: { temperature: 0.55, maxOutputTokens: 1800 },
  };
  if (webSearch) payload.tools = [{ google_search: {} }];
  return payload;
}

function extractAnswer(data) {
  const answer = (data?.candidates?.[0]?.content?.parts || []).map(part => part.text || '').join('\n').trim();
  if (!answer) throw new Error('The AI returned an empty answer. Please try again.');
  const sources = (data?.candidates?.[0]?.groundingMetadata?.groundingChunks || [])
    .map(chunk => chunk.web).filter(web => web?.uri);
  return answer + (sources.length ? '\n\nSources:\n' + sources.map(source => `• ${source.title || source.uri} — ${source.uri}`).join('\n') : '');
}

function validateImage(image, mimeType) {
  if (typeof image !== 'string' || !image.trim()) throw new Error('Please choose a photo first.');
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) throw new Error('Unsupported image type. Use JPEG, PNG or WebP.');
  if (image.length > 10_000_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(image)) throw new Error('That photo is too large or could not be read.');
  return { image, mimeType };
}

async function callGemini(payload) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    const error = new Error('The AI service has not been connected. The site owner must add GEMINI_API_KEY as a secret in the Appwrite Function settings.');
    error.status = 503;
    throw error;
  }
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite';
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(response.status === 429
      ? 'The free AI request allowance has been reached. Please try again later.'
      : response.status === 403 || response.status === 401
        ? 'The AI connection was rejected. Check the private Gemini key and its free-tier access.'
        : 'The AI service is temporarily unavailable. Please try again.');
    error.status = response.status === 429 ? 429 : 502;
    throw error;
  }
  return data;
}

function responseJson(data, status, origin) {
  const allowed = process.env.ALLOWED_ORIGIN || '';
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Vary': 'Origin' };
  if (origin && allowed && origin === allowed) headers['Access-Control-Allow-Origin'] = allowed;
  headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
  headers['Access-Control-Allow-Headers'] = 'Content-Type';
  headers['Access-Control-Max-Age'] = '86400';
  return new Response(JSON.stringify(data), { status, headers });
}

export default async ({ req, res, log, error: logError }) => {
  const origin = req.headers?.origin || req.headers?.Origin || '';
  if (req.method === 'OPTIONS') return responseJson({}, 200, origin);
  if (process.env.ALLOWED_ORIGIN && origin !== process.env.ALLOWED_ORIGIN) {
    return responseJson({ error: 'Origin not allowed.' }, 403, origin);
  }
  try {
    const input = req.bodyJson || (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}));
    const route = input.route;
    const payload = input.payload || {};
    if (route === '/api/health') {
      return responseJson({ ok: true, service: "Little Red's Big Cookbook", aiConfigured: Boolean(process.env.GEMINI_API_KEY) }, 200, origin);
    }
    if (route === '/api/ask') {
      const geminiPayload = buildPayload(payload.messages, Boolean(payload.webSearch), payload.language || 'auto');
      return responseJson({ answer: extractAnswer(await callGemini(geminiPayload)) }, 200, origin);
    }
    if (route === '/api/ask-image') {
      const { image, mimeType } = validateImage(payload.image, payload.mimeType || 'image/jpeg');
      const question = String(payload.question || 'Describe what is visible and identify any ingredients or objects.').slice(0, 2000);
      const geminiPayload = buildPayload([{ role: 'user', content: question }], false, payload.language || 'auto');
      geminiPayload.contents[0].parts.push({ inline_data: { mime_type: mimeType, data: image } });
      return responseJson({ answer: extractAnswer(await callGemini(geminiPayload)) }, 200, origin);
    }
    if (route === '/api/generate-image') {
      return responseJson({ error: 'Image generation is not enabled on this free AI connection. Photo analysis and the AI companion are available separately.' }, 501, origin);
    }
    return responseJson({ error: 'Unknown cookbook AI request.' }, 404, origin);
  } catch (e) {
    if (logError) logError(e?.message || String(e));
    const status = e?.status || 400;
    return responseJson({ error: e?.message || 'The AI could not complete that request.' }, status, origin);
  }
};
