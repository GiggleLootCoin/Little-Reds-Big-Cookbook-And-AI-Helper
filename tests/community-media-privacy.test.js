import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');

test('community media is served with access-controlled signed URLs', async () => {
  const [social, community, moderation] = await Promise.all([
    read('../src/KitchenSocialFeed.tsx'),
    read('../src/CommunityKitchen.tsx'),
    read('../src/CommunityModeration.tsx')
  ]);
  assert.ok(social.includes("createSignedUrls(paths,3600)"));
  assert.ok(community.includes("createSignedUrls(paths,3600)"));
  assert.ok(moderation.includes("createSignedUrls(postPaths,600)"));
  assert.ok(moderation.includes("createSignedUrls(dishPaths,600)"));
  assert.ok(!social.includes('getPublicUrl'));
  assert.ok(!community.includes('getPublicUrl'));
  assert.ok(social.includes("path=userId+'/'+crypto.randomUUID()+'.'+ext;"));
});
