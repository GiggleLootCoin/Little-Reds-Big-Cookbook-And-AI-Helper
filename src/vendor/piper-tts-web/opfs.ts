import { MODEL_CACHE_BASE } from "./fixtures";

export async function writeBlob(url: string, blob: Blob): Promise<void> {
  if (!url.startsWith(MODEL_CACHE_BASE)) return;
  try {
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle("piper", { create: true });
    const path = url.split("/").at(-1)!;
    const file = await dir.getFileHandle(path, { create: true });
    const writable = await file.createWritable();
    await writable.write(blob);
    await writable.close();
  } catch (error) {
    console.error("Piper model cache write failed", error);
  }
}

export async function removeBlob(url: string): Promise<void> {
  if (!url.startsWith(MODEL_CACHE_BASE)) return;
  try {
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle("piper");
    const path = url.split("/").at(-1)!;
    const file = await dir.getFileHandle(path);
    // @ts-ignore FileSystemFileHandle.remove is implemented by OPFS.
    await file.remove();
  } catch (error) {
    console.error("Piper model cache removal failed", error);
  }
}

export async function readBlob(url: string): Promise<Blob | undefined> {
  if (!url.startsWith(MODEL_CACHE_BASE)) return undefined;
  try {
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle("piper", { create: true });
    const path = url.split("/").at(-1)!;
    const file = await dir.getFileHandle(path);
    return await file.getFile();
  } catch {
    return undefined;
  }
}
