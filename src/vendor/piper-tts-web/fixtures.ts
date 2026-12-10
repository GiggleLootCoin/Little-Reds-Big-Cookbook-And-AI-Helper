import type { VoiceId } from "./types";

export const MODEL_CACHE_BASE = "https://local-piper-models.invalid";
export const ONNX_BASE = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/";
export const WASM_BASE = "https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize";
export const PATH_MAP: Record<string, string> = {
  "en_GB-cori-medium": "en/en_GB/cori/medium/en_GB-cori-medium.onnx"
};
