import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const deploy = await readFile(new URL('../.github/workflows/github-pages.yml', import.meta.url), 'utf8');

test('Phone speech is the instant default and Piper remains available as an optional downloadable voice engine', () => {
  assert.equal(packageJson.dependencies['@realtimex/piper-tts-web'], '^1.1.1');
  assert.ok(app.includes("import('@realtimex/piper-tts-web')"));
  assert.ok(app.includes("saved?.startsWith('device:') ? saved : 'device'"));
  assert.ok(app.includes("!downloadedVoices.includes(selectedVoice)"));
  for (const voice of ['en_GB-alba-medium','en_GB-cori-medium','en_GB-jenny_dioco-medium','en_GB-alan-medium','en_US-amy-medium','en_US-hfc_female-medium','en_US-joe-medium','en_GB-cori-high','en_US-lessac-high','en_US-ljspeech-high','en_US-ryan-high']) {
    assert.ok(app.includes(voice), 'Missing voice option: ' + voice);
  }
  assert.ok(app.includes('TtsSession.create({'));
  assert.ok(app.includes('await session.predict(chunks[index])'));
  assert.ok(app.includes('await piper.stored()'));
  assert.ok(app.includes('DOWNLOAD VOICE PACK'));
  assert.ok(app.includes('Voice downloaded and saved on this device'));
  assert.doesNotMatch(app, /https:\/\/translate\.google\.com\/translate_tts/);
  assert.doesNotMatch(app, /KittenTTS|kittenTtsRef|createKittenAudioPlayer/);
  assert.equal(packageJson.scripts['setup:tts'], undefined);
  assert.doesNotMatch(deploy, /emscripten-core|setup:tts|KittenTTS/);
});

test('Piper model downloads are user-selected while the phone voice remains available by default', () => {
  assert.ok(app.includes('Downloading voice · '));
  assert.ok(app.includes('voiceDownloadBusy'));
  assert.ok(app.includes('<option value="device">Automatic phone voice</option>'));
  assert.ok(app.includes("synth.getVoices()"));
  assert.ok(app.includes("synth.addEventListener('voiceschanged', updateVoices)"));
  assert.ok(app.includes("value={'device:' + item.name}"));
  assert.ok(app.includes("en_GB-northern_english_male-medium"));
  assert.ok(app.includes("en_US-kristin-medium"));
  assert.ok(app.includes("es_MX-claude-high"));
  assert.ok(app.includes("fr_FR-siwis-medium"));
  assert.ok(app.includes("de_DE-thorsten-high"));
  assert.ok(app.includes('Your selected voice could not play. Using your phone voice instead.'));
  assert.ok(app.includes('audioContextRef.current'));
  assert.ok(app.includes('context.decodeAudioData(await wav.arrayBuffer())'));
  assert.ok(app.includes('Using your phone voice instead.'));
  assert.ok(app.includes('audioSourceRef.current?.stop()'));
  assert.ok(app.includes('utterance.onerror'));
});

test('hands-free mode always speaks replies and only resumes listening after playback', () => {
  assert.ok(app.includes('if (!voice && !handsFreeRef.current && !preview) return;'));
  assert.ok(app.includes('if (handsFreeRef.current && !preview) window.setTimeout(() => mic(), 500)'));
  assert.ok(app.includes('Your selected voice could not play. Using your phone voice instead.'));
  assert.ok(app.includes('context.decodeAudioData(await wav.arrayBuffer())'));
  assert.ok(app.includes('Using your phone voice instead.'));
  assert.ok(app.includes('The speech playback completion handler restarts the microphone after the reply is spoken.'));
  assert.doesNotMatch(app, /if \(handsFreeRef\.current && \(!voice \|\| !\('speechSynthesis' in window\)/);
});
