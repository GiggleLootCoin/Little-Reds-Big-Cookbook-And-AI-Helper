import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('cookbook runtime does not bundle an unrelated local model downloader', async () => {
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.doesNotMatch(platform, /redai-brain|GGUF|loadModelFromUrl/i);
  assert.doesNotMatch(app, /RedAI|GGUF|load model/i);
  assert.equal(pkg.dependencies['@wllama/wllama'], undefined);
});
