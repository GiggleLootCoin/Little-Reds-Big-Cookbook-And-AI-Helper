import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const deploy = await readFile(new URL('../.github/workflows/github-pages.yml', import.meta.url), 'utf8');

test('cookbook speech uses the phone speech engine without downloading a neural model', () => {
  assert.ok(app.includes('window.speechSynthesis.speak(utterance)'));
  assert.ok(app.includes('new SpeechSynthesisUtterance(text)'));
  assert.ok(app.includes('function previewDeviceVoice()'));
  assert.ok(app.includes('TEST MY VOICE'));
  assert.doesNotMatch(app, /KittenTTS|kittenTtsRef|createKittenAudioPlayer/);
  assert.equal(packageJson.scripts['setup:tts'], undefined);
  assert.doesNotMatch(deploy, /emscripten-core|setup:tts|KittenTTS/);
});

test('phone voice selection follows the chosen language and persists locally', () => {
  assert.ok(app.includes('little-red-cookbook-voice-v1'));
  assert.ok(app.includes('availableVoices.filter(item => item.lang.toLowerCase().startsWith(language.slice(0, 2).toLowerCase()))'));
  assert.ok(app.includes('utterance.lang = locale'));
});

test('speech errors are reported clearly and hands-free mode resumes after speech', () => {
  assert.ok(app.includes('utterance.onerror'));
  assert.ok(app.includes('Voice playback error:'));
  assert.ok(app.includes('if (handsFreeRef.current && !preview) window.setTimeout(() => mic(), 500)'));
});

test('Android voice installation instructions are shown in the voice controls', () => {
  assert.ok(app.includes('General management'));
  assert.ok(app.includes('Text-to-speech'));
  assert.ok(app.includes('Install voice data'));
});
