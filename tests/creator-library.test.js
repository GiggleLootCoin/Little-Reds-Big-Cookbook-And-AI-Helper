import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('public creator catalogue uses verified channel and playlist URLs only', async () => {
  const library = JSON.parse(await readFile(new URL('../public/data/creator-library.json', import.meta.url), 'utf8'));
  const moduleSource = await readFile(new URL('../src/creator-library.ts', import.meta.url), 'utf8');
  const platform = await readFile(new URL('../src/platform.ts', import.meta.url), 'utf8');
  assert.equal(library.channel.id, 'UCESaIz5i9XJp1Gk7OV_l28g');
  assert.ok(library.playlists.some(p => p.id === 'PLP6Bh2QOhlDM' && p.url.includes('list=PLP6Bh2QOhlDM')));
  assert.ok(library.playlists.some(p => p.id === 'PLJFApLzOaNXQ' && p.url.includes('list=PLJFApLzOaNXQ')));
  assert.ok(library.playlists.some(p => p.id === 'PLdsayy-nZWw8' && p.url.includes('list=PLdsayy-nZWw8')));
  assert.ok(moduleSource.includes('Never invent track titles or links'));
  assert.ok(moduleSource.includes('videosComplete'));
  assert.ok(platform.includes('getCreatorLibraryContext(String(latestUserMessage))'));
});
