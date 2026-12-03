import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const setup = await readFile(new URL('../scripts/setup-kitten-tts.mjs', import.meta.url), 'utf8');
const workflow = await readFile(new URL('../.github/workflows/github-pages.yml', import.meta.url), 'utf8');

test('KittenTTS Web SDK is pinned to a reproducible upstream commit', () => {
  assert.ok(setup.includes('c846fe92858f3447f4912226471f5a63983b3f94'));
  assert.ok(setup.includes("['run', 'build']"));
  assert.ok(setup.includes('REQUIRE_KITTEN_TTS'));
  assert.ok(workflow.includes('emscripten-core/setup-emsdk@v15'));
  assert.ok(workflow.includes('REQUIRE_KITTEN_TTS:'));
});

test('KittenTTS is configured as local private speech with the compact int8 model', () => {
  assert.ok(app.includes("model: 'nano-int8'"));
  assert.ok(app.includes('analytics: false'));
  assert.ok(app.includes('ortNumThreads: 2'));
  assert.ok(app.includes('engine.speak(text'));
  assert.ok(app.includes('createKittenAudioPlayer'));
});

test('voice library exposes all eight built-in Kitten voices', () => {
  for (const id of ['bella','jasper','luna','bruno','rosie','hugo','kiki','leo']) {
    assert.ok(app.includes(`value="${id}"`), `Missing Kitten voice ${id}`);
  }
});

test('voice engine preference and selected neural voice persist locally', () => {
  assert.ok(app.includes('little-red-cookbook-speech-engine-v1'));
  assert.ok(app.includes('little-red-cookbook-kitten-voice-v1'));
  assert.ok(app.includes('little-red-cookbook-kitten-speed-v1'));
});

test('non-English speech keeps the existing multilingual device-voice fallback', () => {
  assert.ok(app.includes('KittenTTS Nano is English-only'));
  assert.ok(app.includes('window.speechSynthesis.speak(utterance)'));
  assert.ok(app.includes('Device voices · multilingual'));
});

test('local Kitten playback can be stopped and the engine is disposed on exit', () => {
  assert.ok(app.includes('kittenTtsRef.current?.stopSpeaking()'));
  assert.ok(app.includes('kittenTtsRef.current?.dispose()'));
});

test('Android KittenTTS preview unlocks Web Audio during the tap and reports playback failures', () => {
  assert.ok(app.includes('function createKittenAudioPlayer()'));
  assert.ok(app.includes('audio.resume()'));
  assert.ok(app.includes('buffer.copyToChannel(new Float32Array(samples), 0)'));
  assert.ok(app.includes('async function previewKittenVoice()'));
  assert.ok(app.includes('kittenPlayer.unlock();'));
  assert.ok(app.includes("setKittenStatus('Preview failed: ' + detail)"));
  assert.ok(app.includes("if (voice && speechEngine === 'kitten') kittenPlayer.unlock();"));
});
