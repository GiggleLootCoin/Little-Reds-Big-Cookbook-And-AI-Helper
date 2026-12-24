import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('neural playback has Web Audio, HTML audio and layered voice fallbacks', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const voice = app.slice(app.indexOf('const playAudioElement = async'), app.indexOf('function readTranslatedPage'));
  assert.ok(voice.includes('new Audio(audioUrl)'));
  assert.ok(voice.includes("audio.setAttribute('playsinline', '')"));
  assert.ok(voice.includes('await audio.play()') || voice.includes('audio.play()'));
  assert.ok(voice.includes('context.resume()'));
  assert.ok(voice.includes("context.state !== 'running'"));
  assert.ok(voice.includes('await playAudioElement(audioBlob, engineLabel)'));
  assert.ok(voice.includes('audio.onplaying'));
  assert.ok(voice.includes('The device audio player did not start playback.'));
  assert.ok(voice.includes('window.clearTimeout(startTimer)'));
  assert.ok(app.includes('voiceAudioElementRef'));
  assert.ok(app.includes('audio.pause()'));
  assert.ok(voice.includes("voice: 'Aoede'"));
  assert.ok(voice.includes('window.speechSynthesis.speak(utterance)'));
  assert.ok(voice.includes("utterance.lang = locale || 'en-GB'"));
  assert.ok(voice.includes('await recoverSpokenReply()'));
});

test('voice defaults and reset use download-free online neural voice', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes("return 'gemini:Aoede'"));
  assert.ok(app.includes("setSelectedVoice('gemini:Aoede')"));
  assert.ok(app.includes("localStorage.setItem('little-red-cookbook-voice-v1', 'gemini:Aoede')"));
  assert.doesNotMatch(app, /Piper Cori generates spoken replies locally|63 MB|one-time voice-model download/);
  assert.ok(app.includes('the browser’s built-in speech engine may be used as a backup.'));
});

test('voice fallback preserves selected conversation language', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes("localStorage.setItem('little-red-cookbook-language-v1', language)"));
  assert.ok(app.includes("utterance.lang = locale || 'en-GB'"));
  assert.ok(app.includes("Spoken reply complete · device voice backup."));
});

test('unavailable online TTS never claims it will silently substitute a device voice', async () => {
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  assert.ok(platform.includes('Your selected voice will not be substituted'));
  assert.doesNotMatch(platform, /Your device voice will be used immediately instead/);
});

test('Live Chat continuously listens, waits for natural pauses, and can be interrupted', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const mic = app.slice(app.indexOf('  function mic() {'), app.indexOf('  function toggleHandsFree(enabled: boolean) {'));
  assert.ok(mic.includes('rec.continuous = true'));
  assert.ok(mic.includes('rec.interimResults = true'));
  assert.ok(mic.includes('1100'));
  assert.ok(mic.includes('Recognition services can end a session after a time limit'));
  assert.ok(app.includes('function interruptAndListen()'));
  assert.ok(app.includes("handsFree && voiceSpeaking ? 'INTERRUPT & SPEAK' : 'STOP SPEAKING'"));
  assert.ok(app.includes('Speak in full thoughts, pause naturally'));
});
