import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

test('server health is public and AI fails safely until a server secret is configured', async t => {
  const port = 34120 + Math.floor(Math.random() * 500);
  const child = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, PORT: String(port), GEMINI_API_KEY: '' },
    stdio: 'ignore',
  });
  t.after(() => child.kill('SIGTERM'));

  let health;
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      health = await fetch(`http://127.0.0.1:${port}/api/health`);
      break;
    } catch {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  assert.ok(health, 'server should start and answer health checks');
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), {
    ok: true,
    service: 'Little Red’s Big Cookbook',
    aiConfigured: false,
  });

  const response = await fetch(`http://127.0.0.1:${port}/api/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] }),
  });
  assert.equal(response.status, 503);
  const body = await response.json();
  assert.match(body.error, /private server environment variable/i);
});
