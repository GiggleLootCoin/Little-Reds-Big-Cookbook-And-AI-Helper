import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const deploy = await readFile(new URL('../.github/workflows/github-pages.yml', import.meta.url), 'utf8');

test('online speech is the default and does not rely on Android installed voices', () => {
  assert.ok(app.includes('https://translate.google.com/translate_tts'));
  assert.ok(app.includes('new Audio(url)'));
  assert.ok(app.includes("selectedVoice !== 'device'"));
  assert.ok(app.includes('Online Google voice · not your phone voice'));
  assert.ok(app.includes('function previewDeviceVoice()'));
  assert.ok(app.includes('TEST VOICE NOW'));
  assert.doesNotMatch(app, /KittenTTS|kittenTtsRef|createKittenAudioPlayer/);
  assert.equal(packageJson.scripts['setup:tts'], undefined);
  assert.doesNotMatch(deploy, /emscripten-core|setup:tts|KittenTTS/);
});

test('online speech is chunked for long replies and supports the selected language', () => {
  assert.ok(app.includes('remaining.length > 190'));
  assert.ok(app.includes("encodeURIComponent(locale)"));
  assert.ok(app.includes("encodeURIComponent(chunk)"));
  assert.ok(app.includes("setSpeechStatus('Speaking with the online Google voice.')"));
});

test('phone voice remains an explicit fallback and online failures are reported', () => {
  assert.ok(app.includes('<option value="device">Phone voice · fallback</option>'));
  assert.ok(app.includes('Online voice unavailable:'));
  assert.ok(app.includes('remoteSpeechAudioRef.current?.pause()'));
  assert.ok(app.includes('utterance.onerror'));
});

test('hands-free mode resumes listening after spoken replies', () => {
  assert.ok(app.includes('if (handsFreeRef.current && !preview) window.setTimeout(() => mic(), 500)'));
});
