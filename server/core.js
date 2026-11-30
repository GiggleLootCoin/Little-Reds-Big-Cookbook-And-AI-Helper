const BASE_PROMPT = "You are Red's Kitchen Companion in Little Red's Big Cookbook. Be a caring, intelligent, practical companion and help with all subjects, not only cooking. For food, calculate quantities carefully, show units, explain assumptions, substitutions, timings and safe cooking temperatures. Never invent certainty. The user prefers ingredient-led dish ideas, not rigid meal plans. Use UK metric units by default. Be clear, warm and concise. For current facts, use Google Search grounding when it is enabled and preserve source links.";

export function buildGeminiPayload(messages, webSearch = false, language = 'auto') {
  const languageRule = language === 'auto'
    ? 'Detect the language of the latest user message and reply naturally in that same language. Support language switching at any point and apply the latest language to the entire answer.'
    : `Respond in ${language}. If the user explicitly switches language, follow the new language immediately.`;
  const safeMessages = (Array.isArray(messages) ? messages : []).slice(-12).map(message => ({
    role: message.role === 'model' || message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(message.content ?? '').slice(0, 12000) }],
  })).filter(message => message.parts[0].text.trim());
  const payload = {
    system_instruction: { parts: [{ text: `${BASE_PROMPT} ${languageRule}` }] },
    contents: safeMessages,
    generationConfig: { temperature: 0.55, maxOutputTokens: 1800 },
  };
  if (webSearch) payload.tools = [{ google_search: {} }];
  return payload;
}

export function extractAnswer(data) {
  const answer = (data?.candidates?.[0]?.content?.parts || []).map(part => part.text || '').join('\\n').trim();
  if (!answer) throw new Error('The AI returned an empty answer. Please try again.');
  const sources = (data?.candidates?.[0]?.groundingMetadata?.groundingChunks || [])
    .map(chunk => chunk.web).filter(web => web?.uri);
  return answer + (sources.length ? '\\n\\nSources:\\n' + sources.map(source => `• ${source.title || source.uri} — ${source.uri}`).join('\\n') : '');
}

export function validateImageInput(image, mimeType) {
  if (typeof image !== 'string' || !image.trim()) throw new Error('Please choose a photo first.');
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) throw new Error('Unsupported image type. Please use a JPEG, PNG or WebP photo.');
  if (image.length > 10_000_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(image)) throw new Error('That photo is too large or could not be read.');
  return { image, mimeType };
}
