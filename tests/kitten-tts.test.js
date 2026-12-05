import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const worker = await readFile(new URL('../src/piper-voice-worker.ts', import.meta.url), 'utf8');
const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));

test('the cookbook uses free Piper neural voices rather than Android phone voices', () => {
  assert.ok(packageJson.dependencies['@mintplex-labs/piper-tts-web']?.startsWith('^1.'));
  assert.ok(app.includes('piper-voice-worker'));
  assert.ok(app.includes('INSTALL SELECTED NEURAL VOICE'));
  assert.ok(app.includes('Free Piper neural voices run in the browser'));
  assert.ok(app.includes("item.key !== 'en_GB-alan-medium'"));
  assert.ok(app.includes("!item.key.toLowerCase().includes('kathleen')"));
  assert.ok(app.includes("saved.startsWith('device:')"));
  assert.ok(app.includes("compatibleVoices.find((item: any) => item.key === 'en_GB-jenny_dioco-medium')"));
  assert.ok(worker.includes('engine.voices()'));
  assert.ok(worker.includes('engine.download('));
  assert.ok(worker.includes('engine.predict('));
  assert.ok(worker.includes('engine.stored()'));
  assert.doesNotMatch(app, /speechSynthesis|SpeechSynthesisUtterance|Automatic phone voice|availableVoices/);
});

test('page translation uses the selected neural voice rather than requiring a phone voice', () => {
  assert.ok(app.includes('googleTranslateElementInit'));
  assert.ok(app.includes("pageLanguage:'en'"));
  for (const language of ['es','fr','de','it','pt','ar','hi','zh-CN','ja','ko','ru','nl','pl','tr']) assert.ok(app.includes(language), 'Missing translation language: ' + language);
  assert.ok(app.includes('LISTEN IN THIS LANGUAGE'));
  assert.ok(app.includes('readTranslatedPage'));
  assert.ok(app.includes('speakReply(textToRead, locale, true)'));
  assert.ok(app.includes('setLanguage(locale)'));
  assert.ok(app.includes("messages: [...memoryContext, ...msgs.slice(-24)], language"));
});

test('hands-free mode plays neural audio and resumes listening only after playback ends', () => {
  assert.ok(app.includes("worker.postMessage({ type: 'speak', text: String(text).slice(0, 12000), voiceId: chosen.key })"));
  assert.ok(app.includes('audio.onended = () => {'));
  assert.ok(app.includes('if (handsFreeRef.current) window.setTimeout(() => mic(), 500)'));
  assert.ok(app.includes('audio.play().catch'));
  assert.ok(app.includes('stopSpokenAudio'));
  assert.doesNotMatch(app, /speechSynthesis|SpeechSynthesisUtterance/);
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
  assert.ok(app.includes('For a fair comparison, the rice, jars, preparation, handling, storage and temperature would need to be kept consistent while one condition changes at a time.'));\n  assert.ok(app.includes('Visible changes can also be shaped by ordinary conditions'));\n  assert.ok(!app.includes('not settled scientific proof'));
  assert.ok(app.includes('Stop if you feel pain, dizziness, numbness or unusual breathlessness'));
});
