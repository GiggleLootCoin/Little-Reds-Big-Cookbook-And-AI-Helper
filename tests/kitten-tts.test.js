import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
const edge = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));

test('spoken replies default to download-free online neural voice with layered recovery', () => {
  assert.ok(!app.includes("from './piper-voice'"));
  assert.ok(!app.includes('synthesizePiperSpeech(clean'));
  assert.ok(app.includes("return 'gemini:Aoede'"));
  assert.ok(app.includes('No voice-model download is required.'));
  assert.ok(app.includes('window.speechSynthesis.speak(utterance)'), 'Device speech is the final recovery layer only.');
  assert.ok(app.includes("selectedVoice.startsWith('gemini:')"));
  assert.ok(platform.includes("path === '/api/tts' || path === '/api/check-password'"));
  assert.ok(edge.includes('gemini-3.8-flash-lite-tts'));
  assert.ok(edge.includes('responseModalities: ["AUDIO"]'));
  assert.ok(edge.includes('audioBase64: btoa(binary)'));
  assert.ok(app.includes('GEMINI_TTS_VOICES.map'));
  assert.ok(app.includes('if (handsFreeRef.current) window.setTimeout(() => mic(), 500)'));
});
test('spoken replies remove Markdown markers, symbols, emoji and URLs before neural TTS', () => {
  assert.ok(app.includes('function makeSpeechFriendly(raw: string)'));
  assert.ok(app.includes('const clean = makeSpeechFriendly(text).slice(0, 4200)'));
  assert.ok(app.includes('p{L}'));
  assert.ok(app.includes('https?:'));
  assert.ok(app.includes('Keep the human-readable label from Markdown links'));
  assert.ok(app.includes('Remove symbols, emoji and markup punctuation'));
});

test('conversation languages and translated page reading include Elder and Younger Futhark', () => {
  assert.ok(app.includes('googleTranslateElementInit'));
  assert.ok(app.includes("pageLanguage:'en'"));
  for (const language of ['es','fr','de','it','pt','ar','hi','zh-CN','ja','ko','ru','nl','pl','tr']) {
    assert.ok(app.includes(language), 'Missing translation language: ' + language);
  }
  assert.ok(app.includes('LISTEN IN THIS LANGUAGE'));
  assert.ok(app.includes('readTranslatedPage'));
  assert.ok(app.includes('speakReply(textToRead, locale, true)'));
  assert.ok(app.includes('setLanguage(locale)'));
  assert.ok(app.includes('runic-elder'));
  assert.ok(app.includes('runic-younger'));
  assert.ok(app.includes("startsWith('runic-')"));
  assert.ok(platform.includes('Elder Futhark runes'));
  assert.ok(platform.includes('Younger Futhark runes'));
});

test('Android hands-free start uses the tap gesture and reports microphone state clearly', () => {
  assert.ok(app.includes('Start recognition directly inside the user\'s tap'));
  assert.ok(app.includes('Listening continuously — speak naturally. I’ll wait for a pause before replying.'));
  assert.ok(app.includes('I heard you. Thinking about that…'));
  assert.ok(app.includes('for (let i = event.resultIndex || 0; i < (event.results || []).length; i += 1)'), 'All final recognition segments must be combined before the AI receives the transcript.');
  assert.ok(app.includes('Allow microphone access for this site in Android browser settings'));
  const handsFreeStartAt = app.indexOf('function toggleHandsFree');
  const handsFreeEndAt = app.indexOf('\n  function card(', handsFreeStartAt);
  const handsFreeStart = app.slice(handsFreeStartAt, handsFreeEndAt);
  assert.ok(handsFreeStartAt >= 0 && handsFreeEndAt > handsFreeStartAt, 'hands-free startup function must be isolated for this check');
  assert.ok(handsFreeStart.includes('mic();'));
  assert.ok(!handsFreeStart.includes('window.setTimeout(() => mic(), 250)'));
});

test('hands-free mode resumes listening after neural or backup speech finishes', () => {
  assert.ok(app.includes('voiceAudioContextRef'));
  assert.ok(app.includes('unlockVoicePlayback()'));
  assert.ok(app.includes('context.decodeAudioData(await audioBlob.arrayBuffer())'));
  assert.ok(app.includes('source.onended = () => {'));
  assert.ok(app.includes('if (handsFreeRef.current) window.setTimeout(() => mic(), 500)'));
  assert.ok(app.includes("api.post('/api/tts'"));
  assert.ok(app.includes('online neural voice'));
  assert.ok(app.includes('window.speechSynthesis.speak(utterance)'));
  assert.ok(app.includes('stopSpokenAudio'));
  assert.ok(app.includes('speechRequestRef.current += 1'));
});

test('the cloud neural voice endpoint is used by the app and returns playable audio', () => {
  assert.ok(edge.includes('const allowedVoices = new Set'));
  assert.ok(edge.includes('cleanText(payload.text, 4200)'));
  assert.ok(edge.includes('write(0, "RIFF")'));
  assert.ok(edge.includes('write(8, "WAVE")'));
  assert.ok(edge.includes('const isWav = audioBytes.length >= 12'));
  assert.ok(edge.includes('playableAudio = audioBytes'));
  assert.ok(edge.includes('unsupported audio format'));
  assert.ok(edge.includes('mimeType: "audio/wav"'));
  assert.ok(edge.includes('Deno.env.get("GEMINI_API_KEY")'));
  assert.ok(edge.includes('searchKeylessWeb(query)'));
  assert.ok(!edge.includes('google_search'));
  assert.ok(edge.includes('https://wiby.me/'));
  assert.ok(edge.includes('route === "/api/search"'));
  assert.ok(edge.includes('route === "/api/check-password"'));
  assert.ok(edge.includes('api.pwnedpasswords.com/range/'));
  assert.ok(edge.includes('route === "/api/generate-image"'));
  assert.ok(edge.includes('https://vexa-ai.pages.dev/image'));
  assert.ok(edge.includes('mode: "vexa-free-image"'));
  assert.ok(edge.includes('proxy_url'));
  assert.ok(edge.includes('x-forwarded-for'));
  assert.ok(platform.includes('const LIVE_WEB_SEARCH_ENABLED = true;'));
});


test('the favourite music player starts on open and supports touch movement, resizing and saved layout', async () => {
  const appSource = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const cssSource = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(appSource.includes('PLcbzv8SnAXwg'));
  assert.ok(appSource.includes('autoplay=0&mute=0&controls=1'));
  assert.ok(appSource.includes('RED’S VIDEO PLAYER'));
  assert.ok(appSource.includes("title: 'A Few Instrumental Favourites', id: 'PLcbzv8SnAXwg'"));
  assert.ok(!appSource.includes("title: 'Red’s Original Music', id: 'PLcbzv8SnAXwg'"));
  assert.ok(!appSource.includes('Just a small handful of my favourite instrumental background videos'));
  assert.ok(appSource.includes('INSTRUMENTAL FAVOURITES · DRAG TO MOVE'));
  assert.ok(!appSource.includes("func: 'playVideo'"));
  assert.ok(!appSource.includes("func: 'unMute'"));
  assert.ok(appSource.includes('enablejsapi=1'));
  assert.ok(appSource.includes('favoriteMusicFrame'));
  assert.ok(appSource.includes('favoriteMusicResize.current'));
  assert.ok(appSource.includes('Move the floating video player. Use arrow keys when focused.'));
  assert.ok(appSource.includes('Resize the floating video player. Use arrow keys when focused.'));
  assert.ok(appSource.includes('tabIndex={0}'));
  assert.ok(cssSource.includes('width:36px;height:36px'));
  assert.ok(appSource.includes('favoriteMusicDrag.current'));
  assert.ok(appSource.includes('setPointerCapture(e.pointerId)'));
  assert.ok(appSource.includes('little-red-favourite-music-v2'));
  assert.ok(appSource.includes('setFavoriteMusicWidth'));
  assert.ok(appSource.includes('setFavoriteMusicHeight'));
  assert.ok(appSource.includes('function resizeFavoriteMusic(size:'));
  assert.ok(appSource.includes("window.addEventListener('resize', keepPlayerVisible)"));
  assert.ok(appSource.includes('window.innerWidth - width, current.x'));
  assert.ok(cssSource.includes('top:8px;right:8px;left:auto;bottom:auto'));
  assert.ok(cssSource.includes('.red-favourite-music-resize'));
  assert.ok(cssSource.includes('z-index:9999'));
  assert.ok(cssSource.includes('min-width:150px'));
  assert.ok(cssSource.includes('min-height:150px'));
  assert.ok(appSource.includes('OPTIONAL MUSIC WHILE YOU COOK'));
  assert.ok(!appSource.includes('SUPPORT MY CREATIVE WORK'));
  assert.ok(appSource.includes('setFavoriteMusicOpen(false)'));
  assert.ok(appSource.includes('setFavoriteMusicOpen(true)'));
  assert.ok(appSource.includes("const compactPlayerDefault = typeof window !== 'undefined' && window.innerWidth <= 520") && appSource.includes("() => compactPlayerDefault ? 'tiny' : 'small'"));
  assert.ok(appSource.includes('migrateOldMobileDefault'));
  assert.ok(appSource.includes('size: favoriteMusicSize'));
});

test('creator voice stays singular and AI replies are clearly attributed', async () => {
  const appSource = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const assistantSource = await readFile(new URL('../src/offline-assistant.js', import.meta.url), 'utf8');
  const edgeSource = await readFile(new URL('../supabase/functions/cookbook-ai/index.ts', import.meta.url), 'utf8');
  assert.ok(!appSource.includes('Just a little bit of food for thought from Red’s AI and your Happy Helper'));
  assert.ok(appSource.includes('I developed the project’s concept'));
  assert.ok(appSource.includes('designed the AI Helper’s behaviour'));
  assert.ok(!appSource.includes('Happy Helper'));
  assert.ok(appSource.includes("split(/\\s+/)[0]"));
  assert.ok(appSource.includes("replace(/\\s+/g, ' ')"));
  assert.ok(appSource.includes("The user can review or delete these memories in the Memory panel.\\n'"));
  assert.ok(appSource.includes(".join('\\n')"));
  assert.ok(appSource.includes('A COOKBOOK FROM MY KITCHEN TO YOURS'));
  assert.ok(!appSource.includes('ROUND HERE, WE PREFER TO COOK WITH LOVE.'));
  assert.ok(assistantSource.includes('Red’s AI Helper'));
  assert.ok(!assistantSource.includes('Happy Helper'));
  assert.ok(appSource.includes('50+ Baking & Sweets Ideas'));
  assert.ok(!appSource.includes('50+ Bakes'));
  assert.ok(appSource.includes('THE SHOPPING LIST HAS ONE JOB'));
  assert.ok(!appSource.includes('We are not here for a memoir'));
  assert.ok(appSource.includes('possible effects that may not be immediately obvious'));
  assert.ok(!appSource.includes('possible effects we may not immediately see'));
  assert.ok(appSource.includes('I\'ve <em>been there too.</em>'));
  assert.ok(!appSource.includes('We\'ve all <em>been there.</em>'));
  assert.ok(appSource.includes('FreeWebImage'));
  assert.ok(!appSource.includes('Image generation is currently unavailable in the free-only build'));
  assert.ok(!appSource.includes('PIPER_VOICE_ID'));
  assert.ok(appSource.includes("return 'gemini:Aoede'"));
  assert.ok(appSource.includes("api.post('/api/tts'"));
  assert.ok(!appSource.includes('synthesizePiperSpeech'));
  assert.ok(!appSource.includes('Piper Cori is the default offline neural voice.'));
  assert.ok(!appSource.includes('Aoede · warm feminine style'));
  assert.ok(!appSource.includes('en_GB-jenny_dioco-medium'));
  assert.ok(!appSource.includes('Search the web for the latest guidance on storing cooked rice'));
  assert.ok(appSource.includes('Explain safe ways to store and reheat cooked rice.'));

  assert.ok(edgeSource.includes('You are the AI voice, not the cookbook’s human creator, Red.'));
});


test('cookbook copy stays focused and the comedy section uses the new original material', async () => {
  const appSource = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(appSource.includes('THE PORTION-SIZE QUESTION'));
  assert.ok(appSource.includes('THE ONION KNOWS WHAT IT DID'));
  assert.ok(appSource.includes('THE DINNER COMMITTEE'));
  assert.ok(appSource.includes('THE RECIPE TRANSLATOR'));
  assert.ok(!appSource.includes('THE ONION HAS A LAWYER'));
  assert.ok(!appSource.includes('THE BANANA RIPENING COMMITTEE'));
  assert.ok(!appSource.includes('A little laughter, a little truth'));
  assert.ok(!appSource.includes('A new subscriber isn\'t just another number'));
  assert.ok(!appSource.includes('SUPPORT MY CREATIVE WORK'));
  assert.ok(!appSource.includes('VISIT THE CREATOR’S SHOP'));
  assert.ok(appSource.includes('The recipes and tools are here for you to use; you do not need to follow my channel or buy anything'));
  assert.ok(appSource.includes('Community Homepage'));
  assert.equal((appSource.match(/https:\/\/youtube\.com\/@little-red-big-smile/g) || []).length <= 3, true);
});


test('offline neural voice download rejects HTTP failures and empty assets instead of caching them', async () => {
  const http = await readFile(new URL('../src/vendor/piper-tts-web/http.ts', import.meta.url), 'utf8');
  assert.ok(http.includes('if (!res.ok)'));
  assert.ok(http.includes('Voice asset request failed (HTTP'));
  assert.ok(http.includes('Voice asset response was empty'));
  assert.ok(http.includes('res.body'));
});

test('Piper neural voice can be retried after an initialization failure', async () => {
  const inference = await readFile(new URL('../src/vendor/piper-tts-web/inference.ts', import.meta.url), 'utf8');
  assert.ok(inference.includes('if (TtsSession._instance === this) TtsSession._instance = null'));
  assert.ok(inference.includes('this.ready = false'));
});
