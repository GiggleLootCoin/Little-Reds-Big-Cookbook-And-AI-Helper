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
