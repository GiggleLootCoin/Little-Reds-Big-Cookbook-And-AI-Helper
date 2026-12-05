import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));

test('spoken replies use cloud neural TTS and never download voice packs', () => {
  assert.equal(packageJson.dependencies['@mintplex-labs/piper-tts-web'], undefined);
  assert.ok(app.includes("api.post('/api/tts'"));
  assert.ok(app.includes('Cloud neural voices are ready'));
  assert.ok(app.includes('Nothing is installed or stored as a voice pack on your phone'));
  assert.ok(app.includes('Aoede · warm feminine style'));
  assert.ok(app.includes('Charon · deep masculine style'));
  assert.ok(platform.includes("route: '/api/tts'"));
  assert.ok(edge.includes('gemini-3.8-flash-lite-tts'));
  assert.ok(edge.includes('responseModalities: ["AUDIO"]'));
  assert.ok(edge.includes('audioBase64: btoa(binary)'));
  assert.doesNotMatch(app, /piper-voice-worker|Piper neural|INSTALL SELECTED NEURAL VOICE|engine\.download\(/i);
  assert.doesNotMatch(app, /speechSynthesis|SpeechSynthesisUtterance/);
});

test('cloud speech supports language selection and translated page reading', () => {
  assert.ok(app.includes('googleTranslateElementInit'));
  assert.ok(app.includes("pageLanguage:'en'"));
  for (const language of ['es','fr','de','it','pt','ar','hi','zh-CN','ja','ko','ru','nl','pl','tr']) {
    assert.ok(app.includes(language), 'Missing translation language: ' + language);
  }
  assert.ok(app.includes('LISTEN IN THIS LANGUAGE'));
  assert.ok(app.includes('readTranslatedPage'));
  assert.ok(app.includes('speakReply(textToRead, locale, true)'));
  assert.ok(app.includes('setLanguage(locale)'));
});

test('hands-free mode resumes listening after cloud speech playback finishes', () => {
  assert.ok(app.includes('audio.onended = () => {'));
  assert.ok(app.includes('if (handsFreeRef.current) window.setTimeout(() => mic(), 500)'));
  assert.ok(app.includes('audio.play()'));
  assert.ok(app.includes('stopSpokenAudio'));
  assert.ok(app.includes('speechRequestRef.current += 1'));
});

test('the cloud voice endpoint validates input and returns playable WAV audio', () => {
  assert.ok(edge.includes('const allowedVoices = new Set'));
  assert.ok(edge.includes('cleanText(payload.text, 4200)'));
  assert.ok(edge.includes('write(0, "RIFF")'));
  assert.ok(edge.includes('write(8, "WAVE")'));
  assert.ok(edge.includes('mimeType: "audio/wav"'));
  assert.ok(edge.includes('Deno.env.get("GEMINI_API_KEY")'));
});


test('Red’s two favourite background tracks play in sequence and loop', async () => {
  const appSource = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(appSource.includes('nxWqswMOoDE'));
  assert.ok(appSource.includes('playlist=nxWqswMOoDE%2C2L-8AEAJ1FY&loop=1&autoplay=1&mute=0&controls=1&playsinline=1'));
  assert.ok(appSource.includes('A COUPLE OF MY FAVOURITE ONES'));
  assert.ok(appSource.includes('use YouTube controls to mute, pause or resume'));
  assert.ok(appSource.includes('A little music from the moment the cookbook opens'));
  const cssSource = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.match(cssSource, /\\.red-favourite-music\\{[^}]*top:12px;right:12px/);
  assert.match(cssSource, /\\.red-favourite-music-toggle\\{[^}]*top:12px;right:12px/);\n  assert.match(cssSource, /min-width:216px;min-height:250px/);\n  assert.match(cssSource, /min-height:200px/);
  assert.ok(appSource.includes('setFavoriteMusicOpen(false)'));
  assert.ok(appSource.includes('setFavoriteMusicOpen(true)'));
  assert.ok(appSource.includes("useState<'tiny' | 'small' | 'large'>('tiny')"));
  assert.ok(appSource.includes("setFavoriteMusicSize('tiny')"));
  assert.ok(appSource.includes("setFavoriteMusicSize('small')"));
  assert.ok(appSource.includes("setFavoriteMusicSize('large')"));
  assert.ok(appSource.includes('favoriteMusicPosition'));
  assert.ok(appSource.includes('favoriteMusicDrag.current'));
  assert.ok(appSource.includes('setPointerCapture(e.pointerId)'));
  assert.ok(appSource.includes('setFavoriteMusicHeight(h => Math.max(250, h - 40))'));
  assert.ok(appSource.includes('setFavoriteMusicHeight(h => Math.min(460, h + 40))'));
  assert.ok(appSource.includes('A COUPLE OF MY FAVOURITE ONES'));
  assert.ok(appSource.includes('DRAG TO MOVE'));
  assert.ok(appSource.includes('2L-8AEAJ1FY'));
  assert.ok(appSource.includes('Both favourites take turns and repeat'));
  assert.doesNotMatch(appSource, /autoplay=1&mute=1/);
  assert.doesNotMatch(appSource, /videoseries\?list=.*autoplay=1/i);
});


test('creator voice stays singular and AI replies are clearly attributed', async () => {
  const appSource = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const assistantSource = await readFile(new URL('../src/offline-assistant.js', import.meta.url), 'utf8');
  const edgeSource = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(appSource.includes('Just a little bit of food for thought from Red’s AI and your Happy Helper'));
  assert.ok(appSource.includes('A COOKBOOK FROM MY KITCHEN TO YOURS'));
  assert.ok(!appSource.includes('ROUND HERE, WE PREFER TO COOK WITH LOVE.'));
  assert.ok(assistantSource.includes('Red’s AI Companion and Happy Helper'));
  assert.ok(edgeSource.includes('You are the AI voice, not the cookbook’s human creator, Red.'));
});
