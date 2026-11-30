import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGeminiPayload, extractAnswer, validateImageInput } from '../server/core.js';

test('chat payload keeps conversation roles and adds automatic multilingual instructions', () => {
  const payload = buildGeminiPayload([
    { role: 'user', content: 'Bonjour' },
    { role: 'assistant', content: 'Bonjour !' },
    { role: 'user', content: 'Que puis-je cuisiner ?' },
  ], false, 'auto');
  assert.equal(payload.contents.length, 3);
  assert.equal(payload.contents[1].role, 'model');
  assert.match(payload.system_instruction.parts[0].text, /detect the language/i);
  assert.equal(payload.tools, undefined);
});

test('web search is enabled only when explicitly requested', () => {
  const payload = buildGeminiPayload([{ role: 'user', content: 'What is new?' }], true, 'en');
  assert.deepEqual(payload.tools, [{ google_search: {} }]);
});

test('answer extraction includes grounded source links when supplied', () => {
  const answer = extractAnswer({ candidates: [{ content: { parts: [{ text: 'A grounded answer.' }] }, groundingMetadata: { groundingChunks: [{ web: { title: 'Source', uri: 'https://example.com' } }] } }] });
  assert.match(answer, /A grounded answer/);
  assert.match(answer, /https:\/\/example.com/);
});

test('image input rejects missing or non-image payloads', () => {
  assert.throws(() => validateImageInput('', 'image/jpeg'), /photo/i);
  assert.throws(() => validateImageInput('YWJj', 'text/plain'), /image type/i);
  assert.equal(validateImageInput('YWJj', 'image/jpeg').mimeType, 'image/jpeg');
});
