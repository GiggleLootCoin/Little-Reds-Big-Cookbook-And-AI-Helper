import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');

test('community media is served with access-controlled signed URLs', async () => {
  const [social, community, moderation, migration] = await Promise.all([
    read('../src/KitchenSocialFeed.tsx'),
    read('../src/CommunityKitchen.tsx'),
    read('../src/CommunityModeration.tsx'),
    read('../supabase/migrations/20261210220023_secure_community_media_and_moderator_rpcs.sql')
  ]);
  assert.ok(social.includes("createSignedUrls(paths,3600)"));
  assert.ok(community.includes("createSignedUrls(paths,3600)"));
  assert.ok(moderation.includes("createSignedUrls(postPaths,600)"));
  assert.ok(moderation.includes("createSignedUrls(dishPaths,600)"));
  assert.ok(!social.includes('getPublicUrl'));
  assert.ok(!community.includes('getPublicUrl'));
  assert.ok(social.includes("path=userId+'/'+crypto.randomUUID()+'.'+ext;"));
  assert.ok(migration.includes('SET public = false'));
  assert.ok(migration.includes('Public can read approved kitchen media'));
  assert.ok(migration.includes('Owners can read their kitchen media'));
  assert.ok(migration.includes('Moderators can read pending public kitchen media'));
  assert.ok(migration.includes('SECURITY INVOKER'));
});
