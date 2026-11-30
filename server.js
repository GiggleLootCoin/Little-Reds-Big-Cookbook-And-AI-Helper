import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildGeminiPayload, extractAnswer, validateImageInput } from './server/core.js';

const app = express();
const port = Number(process.env.PORT || 3000);
const root = path.dirname(fileURLToPath(import.meta.url));
const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite';
app.set('trust proxy', 1);
app.use(express.json({ limit: '12mb' }));

const requests = new Map();
app.use('/api', (req, res, next) => {
  const now = Date.now();
  const key = req.ip || 'unknown';
  const recent = (requests.get(key) || []).filter(time => now - time < 60_000);
  if (recent.length >= 30) return res.status(429).json({ error: 'Too many requests in a short time. Please wait a minute and try again.' });
  recent.push(now);
  requests.set(key, recent);
  next();
});

function requireKey(res) {
  if (process.env.GEMINI_API_KEY) return true;
  res.status(503).json({ error: 'The AI service has not been connected yet. The site owner must add GEMINI_API_KEY as a private server environment variable in Render. Never paste a key into this page.' });
  return false;
}

async function callGemini(payload) {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(response.status === 429
      ? 'The free AI request allowance has been reached. Please try again later.'
      : response.status === 403 || response.status === 401
        ? 'The server AI connection was rejected. The site owner needs to check the private Gemini key and its free-tier access.'
        : 'The AI service is temporarily unavailable. Please try again.');
    error.status = response.status === 429 ? 429 : 502;
    throw error;
  }
  return data;
}

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'Little Red’s Big Cookbook', aiConfigured: Boolean(process.env.GEMINI_API_KEY) }));

app.post('/api/ask', async (req, res) => {
  if (!requireKey(res)) return;
  const messages = req.body?.messages;
  if (!Array.isArray(messages) || !messages.length) return res.status(400).json({ error: 'Please enter a question first.' });
  try {
    const payload = buildGeminiPayload(messages, Boolean(req.body.webSearch), req.body.language || 'auto');
    res.json({ answer: extractAnswer(await callGemini(payload)) });
  } catch (error) {
    res.status(error.status || 502).json({ error: error.message || 'The AI could not answer just now.' });
  }
});

app.post('/api/ask-image', async (req, res) => {
  if (!requireKey(res)) return;
  try {
    const { image, mimeType } = validateImageInput(req.body?.image, req.body?.mimeType || 'image/jpeg');
    const question = String(req.body?.question || 'Describe what is visible and identify any ingredients or objects.').slice(0, 2000);
    const payload = buildGeminiPayload([{ role: 'user', content: question }], false, req.body?.language || 'auto');
    payload.contents[0].parts.push({ inline_data: { mime_type: mimeType, data: image } });
    res.json({ answer: extractAnswer(await callGemini(payload)) });
  } catch (error) {
    res.status(error.status || 400).json({ error: error.message || 'The photo could not be analysed.' });
  }
});

app.post('/api/generate-image', (_req, res) => res.status(501).json({
  error: 'Image generation is not enabled on this free hosting setup. The button is intentionally unavailable rather than pretending an image was created. Photo analysis and the AI companion remain separate features.',
}));

app.use(express.static(path.join(root, 'dist'), { index: false }));
app.get('*', (_req, res) => res.sendFile(path.join(root, 'dist', 'index.html')));
app.listen(port, '0.0.0.0', () => console.log(`Cookbook server listening on ${port}`));
