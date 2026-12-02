import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const sdkCommit = 'c846fe92858f3447f4912226471f5a63983b3f94';
const cacheRoot = join(homedir(), '.cache', 'little-red-cookbook-kitten-web-' + sdkCommit);
const packageLink = join(root, 'node_modules', '@kittentts', 'web');
const builtEntry = join(cacheRoot, 'lib', 'index.js');
const required = process.env.REQUIRE_KITTEN_TTS === '1';

function makeFallback(reason) {
  mkdirSync(dirname(packageLink), { recursive: true });
  rmSync(packageLink, { recursive: true, force: true });
  mkdirSync(packageLink, { recursive: true });
  writeFileSync(join(packageLink, 'package.json'), JSON.stringify({
    name: '@kittentts/web',
    version: '0.0.0-local-fallback',
    type: 'module',
    exports: { '.': { types: './index.d.ts', import: './index.js' } }
  }, null, 2));
  writeFileSync(join(packageLink, 'index.js'), `export class KittenTTS { static async create() { throw new Error(${JSON.stringify(reason)}); } }\nexport function createBrowserAudioPlayer() { return {}; }\n`);
  writeFileSync(join(packageLink, 'index.d.ts'), `export type KittenTTSVoiceId = 'bella' | 'jasper' | 'luna' | 'bruno' | 'rosie' | 'hugo' | 'kiki' | 'leo';\nexport interface KittenTTSCreateOptions { model?: 'nano-int8' | 'nano' | 'micro' | 'mini'; defaultVoice?: KittenTTSVoiceId; speed?: number; analytics?: boolean; ortNumThreads?: number; player?: unknown; }\nexport interface KittenTTSInstance { speak(text: string, options?: { voice?: KittenTTSVoiceId; speed?: number; onPlaybackStart?: () => void }): Promise<unknown>; dispose(): Promise<void>; }\nexport declare class KittenTTS { static create(options?: KittenTTSCreateOptions, progress?: (value: number, info?: {stage?: string}) => void): Promise<KittenTTSInstance>; }\nexport declare function createBrowserAudioPlayer(): unknown;\n`);
  console.warn('KittenTTS SDK not built in this environment; device voices remain available. ' + reason);
}

if (existsSync(builtEntry)) {
  mkdirSync(dirname(packageLink), { recursive: true });
  rmSync(packageLink, { recursive: true, force: true });
  symlinkSync(cacheRoot, packageLink, process.platform === 'win32' ? 'junction' : 'dir');
  console.log('KittenTTS Web SDK already built and linked.');
  process.exit(0);
}

try {
  execFileSync('emcc', ['--version'], { stdio: 'ignore' });
} catch {
  const reason = 'Emscripten is not installed, so the optional local KittenTTS engine was not built.';
  if (required) throw new Error(reason);
  makeFallback(reason);
  process.exit(0);
}

rmSync(cacheRoot, { recursive: true, force: true });
mkdirSync(dirname(cacheRoot), { recursive: true });
execFileSync('git', ['clone', 'https://github.com/KittenML/KittenTTS-web.git', cacheRoot], { stdio: 'inherit' });
execFileSync('git', ['checkout', '--detach', sdkCommit], { cwd: cacheRoot, stdio: 'inherit' });
execFileSync('npm', ['install', '--no-audit', '--no-fund'], { cwd: cacheRoot, stdio: 'inherit' });
execFileSync('npm', ['run', 'build'], { cwd: cacheRoot, stdio: 'inherit' });
if (!existsSync(builtEntry)) throw new Error('KittenTTS SDK build did not produce lib/index.js.');
mkdirSync(dirname(packageLink), { recursive: true });
rmSync(packageLink, { recursive: true, force: true });
symlinkSync(cacheRoot, packageLink, process.platform === 'win32' ? 'junction' : 'dir');
console.log('KittenTTS Web SDK built from pinned commit ' + sdkCommit + ' and linked.');
