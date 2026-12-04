import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const deploy = await readFile(new URL('../.github/workflows/github-pages.yml', import.meta.url), 'utf8');

test('phone speech is the default and no large voice engine is downloaded by the cookbook', () => {
  assert.equal(packageJson.dependencies['@realtimex/piper-tts-web'], undefined);
  assert.doesNotMatch(app, /Piper|piper|downloadSelectedVoice|DOWNLOAD VOICE PACK/);
  assert.ok(app.includes("saved?.startsWith('device:') ? saved : 'device'"));
  assert.ok(app.includes("synth.getVoices()"));
  assert.ok(app.includes("synth.addEventListener('voiceschanged', updateVoices)"));
  assert.ok(app.includes("value={'device:' + item.name}"));
  assert.ok(app.includes('<option value="device">Automatic phone voice</option>'));
  assert.ok(app.includes('No voice packs are downloaded'));
  assert.doesNotMatch(app, /https:\/\/translate\.google\.com\/translate_tts/);
  assert.doesNotMatch(app, /KittenTTS|kittenTtsRef|createKittenAudioPlayer/);
  assert.equal(packageJson.scripts['setup:tts'], undefined);
  assert.doesNotMatch(deploy, /emscripten-core|setup:tts|KittenTTS/);
});

test('page translation offers common languages and reads the translated page aloud', () => {
  assert.ok(app.includes('googleTranslateElementInit'));
  assert.ok(app.includes("pageLanguage:'en'"));
  for (const language of ['es','fr','de','it','pt','ar','hi','zh-CN','ja','ko','ru','nl','pl','tr']) {
    assert.ok(app.includes(language), 'Missing translation language: ' + language);
  }
  assert.ok(app.includes('LISTEN IN THIS LANGUAGE'));
  assert.ok(app.includes('readTranslatedPage'));
  assert.ok(app.includes('new SpeechSynthesisUtterance(chunks[index])'));
  assert.ok(app.includes('setLanguage(locale)'));
  assert.ok(app.includes("messages: [...memoryContext, ...msgs.slice(-24)], language"));
});

test('hands-free mode speaks replies and only resumes listening after playback', () => {
  assert.ok(app.includes('if (!voice && !handsFreeRef.current && !preview) return;'));
  assert.ok(app.includes('utterance.onend = () => { setVoiceSpeaking(false); setSpeechStatus(\'Spoken reply finished.\'); if (handsFreeRef.current && !preview) window.setTimeout(() => mic(), 500); };'));
  assert.ok(app.includes('utterance.onerror'));
  assert.ok(app.includes('utterance.lang = locale'));
  assert.doesNotMatch(app, /downloadSelectedVoice|voiceDownloadBusy|downloadedVoices/);
});

test('welcome letter puts love at the heart of the cooking experience', () => {
  assert.ok(app.includes('THE MOST IMPORTANT INGREDIENT'));
  assert.ok(app.includes('ROUND HERE, WE PREFER TO COOK WITH LOVE.'));
  assert.ok(app.includes('The words you say to yourself matter'));
});

test('wellbeing collection includes gentle movement, box breathing and grounded rice-experiment context', () => {
  assert.ok(app.includes('A few gentle stretches for everyday comfort'));
  assert.ok(app.includes('Box breathing: a simple pause'));
  assert.ok(app.includes('The words you live with: kinder self-talk'));
  assert.ok(app.includes('Have you heard of the rice experiment?'));
  assert.ok(app.includes('not settled scientific proof'));
  assert.ok(app.includes('Stop if you feel pain, dizziness, numbness or unusual breathlessness'));
});
