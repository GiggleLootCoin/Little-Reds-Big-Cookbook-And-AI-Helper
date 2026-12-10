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


test('community gallery welcomes appropriate creative images and publishes approved posts only', async () => {
  const community = await readFile(new URL('../src/CommunityKitchen.tsx', import.meta.url), 'utf8');
  const socialFeed = await readFile(new URL('../src/KitchenSocialFeed.tsx', import.meta.url), 'utf8');
  for (const mime of ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']) {
    assert.ok(community.includes(mime), `Community image upload should accept ${mime}`);
  }
  assert.match(community, /eq\('moderation_status','approved'\)/);
  assert.match(community, /Share something from your world/);
  assert.match(community, /Post title/);
  assert.match(socialFeed, /file\.type\.startsWith\('image\/'\)/);
  assert.match(socialFeed, /Share your videos, music, links, photos and ideas/);
});
