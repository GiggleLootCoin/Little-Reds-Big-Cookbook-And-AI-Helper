import { TtsSession } from "./vendor/piper-tts-web";

export const PIPER_VOICE_ID = "en_GB-cori-medium";
export const PIPER_VOICE_LABEL = "Cori · English (UK) · Piper offline";
const MODEL_FILE = "en_GB-cori-medium.onnx";
const CONFIG_FILE = MODEL_FILE + ".json";
const READY_FILE = MODEL_FILE + ".ready";
const MIN_MODEL_BYTES = 10 * 1024 * 1024;

export type PiperDownloadProgress = {
  file: string;
  loaded: number;
  total: number;
  percent: number;
};

type ProgressHandler = (progress: PiperDownloadProgress) => void;

let sessionPromise: Promise<TtsSession> | null = null;
let downloadPromise: Promise<void> | null = null;

async function getPiperDirectory(create = true): Promise<FileSystemDirectoryHandle> {
  if (!("storage" in navigator) || !("getDirectory" in navigator.storage)) {
    throw new Error("This browser does not support on-device voice storage. Open the cookbook in current Chrome on Android.");
  }
  const root = await navigator.storage.getDirectory();
  return await root.getDirectoryHandle("piper", { create });
}

async function readOpfsFile(name: string): Promise<File | null> {
  try {
    const dir = await getPiperDirectory(false);
    const handle = await dir.getFileHandle(name);
    return await handle.getFile();
  } catch {
    return null;
  }
}

export async function isPiperVoiceReady(): Promise<boolean> {
  const [model, config, marker] = await Promise.all([
    readOpfsFile(MODEL_FILE),
    readOpfsFile(CONFIG_FILE),
    readOpfsFile(READY_FILE)
  ]);
  return Boolean(model && model.size > MIN_MODEL_BYTES && config && config.size > 100 && marker);
}

async function writeResponseToOpfs(
  url: string,
  fileName: string,
  onProgress?: ProgressHandler
): Promise<void> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error("The offline voice file could not be downloaded (HTTP " + response.status + ").");
  const total = Number(response.headers.get("content-length") || 0);
  const dir = await getPiperDirectory(true);
  const handle = await dir.getFileHandle(fileName, { create: true });
  const writable = await handle.createWritable();
  let loaded = 0;

  try {
    if (response.body) {
      const reader = response.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        await writable.write(value);
        loaded += value.byteLength;
        onProgress?.({
          file: fileName,
          loaded,
          total,
          percent: total ? Math.min(100, Math.round((loaded / total) * 100)) : 0
        });
      }
    } else {
      const blob = await response.blob();
      await writable.write(blob);
      loaded = blob.size;
      onProgress?.({ file: fileName, loaded, total: total || loaded, percent: 100 });
    }
    await writable.close();
  } catch (error) {
    try { await writable.abort(error); } catch {}
    throw error;
  }
}

export async function downloadPiperVoice(onProgress?: ProgressHandler): Promise<void> {
  if (await isPiperVoiceReady()) return;
  if (downloadPromise) return downloadPromise;

  downloadPromise = (async () => {
    const modelUrl = (import.meta.env.BASE_URL || "./") + "models/" + MODEL_FILE;
    const configUrl = (import.meta.env.BASE_URL || "./") + "models/" + CONFIG_FILE;
    try { await navigator.storage.persist(); } catch {}

    const estimate = await navigator.storage.estimate().catch(() => null);
    if (estimate?.quota && estimate.usage !== undefined) {
      const available = estimate.quota - estimate.usage;
      if (available < 72 * 1024 * 1024) {
        throw new Error("There may not be enough free device storage for the 63 MB offline voice. Free some space and try again.");
      }
    }

    await writeResponseToOpfs(modelUrl, MODEL_FILE, onProgress);
    await writeResponseToOpfs(configUrl, CONFIG_FILE, onProgress);
    const dir = await getPiperDirectory(true);
    const marker = await dir.getFileHandle(READY_FILE, { create: true });
    const writable = await marker.createWritable();
    await writable.write(new Blob(["piper-cori-medium-v1"]));
    await writable.close();
  })();

  try {
    await downloadPromise;
  } catch (error) {
    downloadPromise = null;
    throw error;
  }
  downloadPromise = null;
}

export async function synthesizePiperSpeech(
  text: string,
  onProgress?: ProgressHandler
): Promise<Blob> {
  const cleanText = String(text || "").trim();
  if (!cleanText) throw new Error("There is no reply text to speak.");

  await downloadPiperVoice(onProgress);
  if (!sessionPromise) {
    sessionPromise = TtsSession.create({
      voiceId: PIPER_VOICE_ID,
      allowLocalModels: true,
      fallbackStrategy: "cdn",
      logger: message => {
        if (/failed|error/i.test(message)) console.warn("[Piper]", message);
      }
    });
  }

  try {
    const session = await sessionPromise;
    return await session.predict(cleanText);
  } catch (error) {
    sessionPromise = null;
    throw error;
  }
}
