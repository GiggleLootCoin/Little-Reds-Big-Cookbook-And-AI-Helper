import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('neural audio retains an HTML audio playback fallback when Web Audio fails', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const voice = app.slice(app.indexOf('const playAudioElement = async'), app.indexOf("if (selectedVoice === 'piper:cori')"));
  assert.ok(voice.includes('new Audio(audioUrl)'));
  assert.ok(voice.includes("audio.setAttribute('playsinline', '')"));
  assert.ok(voice.includes('await audio.play()') || voice.includes('audio.play()'));
  assert.ok(voice.includes('context.resume()'));
  assert.ok(voice.includes('context.state !== \'running\''));
  assert.ok(voice.includes('await playAudioElement(audioBlob, engineLabel)'));
  assert.ok(voice.includes('audio.onplaying'));
  assert.ok(voice.includes('The device audio player did not start playback.'));
  assert.ok(voice.includes('window.clearTimeout(startTimer)'));
  assert.ok(app.includes('voiceAudioElementRef'));
  assert.ok(app.includes('audio.pause()'));
  assert.doesNotMatch(app, /speechSynthesis|SpeechSynthesisUtterance/);
});


test('selected conversation language persists and Piper never speaks a different language', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes("localStorage.setItem('little-red-cookbook-language-v1', language)"));
  assert.ok(app.includes("if (locale !== 'en-GB')"));
  assert.ok(app.includes('Piper Cori is an English (UK) voice.'));
  assert.ok(app.includes('Your selected language and voice have been kept unchanged'));
});

test('unavailable online TTS never claims it will silently substitute a device voice', async () => {
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  assert.ok(platform.includes('Your selected voice will not be substituted'));
  assert.doesNotMatch(platform, /Your device voice will be used immediately instead/);
});
