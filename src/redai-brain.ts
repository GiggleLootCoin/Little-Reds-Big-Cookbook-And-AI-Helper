import { Wllama } from '@wllama/wllama';
import wasmUrl from '@wllama/wllama/esm/wasm/wllama.wasm?url';

// This is the exact fixed GGUF asset published by the RedAI project.
// It is fetched only after the user chooses "Load RedAI brain".
export const REDAI_MODEL_URL = 'https://github.com/GiggleLootCoin/RedAI_ByLittleRedBigSmile/releases/download/redai-brain-v1/redai.gguf';
const PATH_CONFIG = { default: wasmUrl };
let engine: Wllama | null = null;
let loading: Promise<void> | null = null;

export function isRedAIBrainReady() {
  return Boolean(engine);
}

export async function loadRedAIBrain(onProgress?: (percent: number) => void) {
  if (engine) return;
  if (loading) return loading;
  loading = (async () => {
    if (!('WebAssembly' in window) || !('Worker' in window)) {
      throw new Error('This browser does not support the local AI runtime. Open the cookbook in an up-to-date Chrome browser.');
    }
    try {
      const estimate = await navigator.storage?.estimate?.();
      const free = estimate?.quota && estimate?.usage !== undefined ? estimate.quota - estimate.usage : undefined;
      if (free !== undefined && free < 600 * 1024 * 1024) {
        throw new Error('Your browser reports less than 600 MB of free storage. Please clear some space before downloading the local AI model.');
      }
      await navigator.storage?.persist?.();
    } catch (error) {
      if (error instanceof Error && error.message.includes('less than 600 MB')) throw error;
    }
    const candidate = new Wllama(PATH_CONFIG);
    try {
      await candidate.loadModelFromUrl(REDAI_MODEL_URL, {
        n_ctx: 512,
        n_threads: 2,
        n_gpu_layers: 0,
        progressCallback: ({ loaded, total }: { loaded: number; total: number }) => {
          if (total > 0) onProgress?.(Math.min(100, Math.round(loaded / total * 100)));
        },
      });
      engine = candidate;
      onProgress?.(100);
    } catch (error) {
      try { await candidate.exit(); } catch {}
      throw error;
    }
  })();
  try {
    await loading;
  } finally {
    loading = null;
  }
}

export async function askRedAIBrain(messages: Array<{ role: string; content: string }>) {
  if (!engine) throw new Error('RedAI brain is not loaded yet. Tap LOAD REDAI BRAIN first.');
  const result = await engine.createChatCompletion({
    messages: messages.slice(-8).map(m => ({
      role: (['system', 'user', 'assistant'].includes(m.role) ? m.role : 'user') as 'system' | 'user' | 'assistant',
      content: String(m.content || ''),
    })),
    max_tokens: 256,
    temperature: 0.65,
    top_p: 0.9,
    top_k: 40,
  });
  const answer = result?.choices?.[0]?.message?.content;
  if (typeof answer !== 'string' || !answer.trim()) throw new Error('RedAI returned an empty reply. Try a shorter question.');
  return answer.trim();
}
