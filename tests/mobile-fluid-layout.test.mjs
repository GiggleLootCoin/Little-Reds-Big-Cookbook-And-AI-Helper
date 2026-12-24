import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('final mobile layout overrides legacy sticky headers and share actions', async () => {
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  const natural = css.lastIndexOf('/* 2026-12-12 — natural mobile scrolling');
  assert.ok(natural >= 0, 'natural scrolling override must remain in the stylesheet');
  const finalCss = css.slice(natural);
  assert.match(finalCss, /\.app>header[\s\S]*?position:relative!important/);
  assert.match(finalCss, /\.cookbook-share-actions\s*\{\s*position:static!important/);
  assert.match(finalCss, /\.app \.chatlayout>aside\s*\{position:static!important/);
  assert.match(finalCss, /#root,\.app\s*\{[\s\S]*?overflow:visible!important/);
});

test('tiny floating video player is genuinely compact and still expandable on Android', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(app.includes("size === 'tiny' ? 130"));
  assert.ok(app.includes("size === 'tiny' ? 110"));
  assert.ok(app.includes("savedWidth > 130"));
  assert.ok(app.includes("Math.max(120,"));
  assert.ok(css.includes(".red-favourite-music.size-tiny .red-favourite-music-actions button:nth-child(3),"));
  assert.ok(css.includes(".red-favourite-music.size-tiny .red-favourite-music-actions button:nth-child(5){display:none}"));
});

test('both fireplace layers reuse one cache-busted GIF URL to avoid duplicate mobile downloads', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const sharedSource = "appImage('1796534781944.gif') + '?v=20261208-3'";
  assert.equal(app.split(sharedSource).length - 1, 2);
});

test('fireplace foreground shows the complete frame over a filled blurred backdrop', async () => {
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  const natural = css.lastIndexOf('/* 2026-12-12 — natural mobile scrolling');
  const finalCss = css.slice(natural);
  const foreground = finalCss.match(/img\.winter-fireplace-gif\s*\{([^}]+)\}/);
  const backdrop = finalCss.match(/img\.winter-fireplace-backdrop\s*\{([^}]+)\}/);
  assert.ok(foreground, 'foreground fireplace layer must have final sizing rules');
  assert.ok(backdrop, 'background fireplace layer must have final sizing rules');
  assert.match(foreground[1], /object-fit:contain!important/);
  assert.match(backdrop[1], /object-fit:cover!important/);
  assert.match(backdrop[1], /filter:blur\(/);
});

test('page scrolling stays natural on touch devices', async () => {
  const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
  const natural = css.lastIndexOf('/* 2026-12-12 — natural mobile scrolling');
  const finalCss = css.slice(natural);
  assert.match(finalCss, /html,body\s*\{[\s\S]*?overscroll-behavior-y:auto!important/);
  assert.match(finalCss, /-webkit-overflow-scrolling:touch/);
  assert.match(finalCss, /body\s*\{overflow-x:hidden!important\}/);
});


test('startup shell includes a no-JavaScript fallback and bounded cache recovery', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<noscript>[\s\S]*?JavaScript is needed to open the cookbook[\s\S]*?<\/noscript>/);
  assert.match(html, /setTimeout\(function \(\)[\s\S]*?}, 15000\)/);
  assert.match(html, /registration\.scope/);
  assert.match(html, /key\.startsWith\('little-red-cookbook-'\)/);
  assert.match(html, /Refresh the cookbook safely/);
});


test('voice smoke test uses online neural voice by default and reserves device speech for recovery', async () => {
  const script = await readFile(new URL('../scripts/piper-smoke.mjs', import.meta.url), 'utf8');
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(script, /piper:cori/);
  assert.match(script, /Aoede online neural/);
  assert.doesNotMatch(script, /SpeechSynthesis|speechSynthesis|device:default/);
  assert.match(app, /value=\{'gemini:' \+ item\.name\}/);
  assert.match(app, /window\.speechSynthesis\.speak\(utterance\)/);
});

test('optional live integration matrix remains explicitly quota-safe', async () => {
  const workflow = await readFile(new URL('../.github/workflows/github-pages.yml', import.meta.url), 'utf8');
  assert.match(workflow, /run_live_smoke/);
  assert.match(workflow, /response\.status === 429/);
  assert.match(workflow, /No paid fallback is used/);
});
