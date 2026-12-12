import { ProgressCallback } from "./types";

export async function fetchBlob(url: string, callback?: ProgressCallback): Promise<Blob> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Voice asset request failed (HTTP ${res.status}): ${url}`);
  }

  const contentType = res.headers.get("Content-Type") ?? undefined;
  const contentLength = Number(res.headers.get("Content-Length") ?? 0);
  if (!res.body) {
    const blob = await res.blob();
    if (!blob.size) throw new Error(`Voice asset response was empty: ${url}`);
    callback?.({ url, total: contentLength || blob.size, loaded: blob.size });
    return blob;
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let receivedLength = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    chunks.push(value);
    receivedLength += value.byteLength;
    callback?.({ url, total: contentLength, loaded: receivedLength });
  }
  if (!receivedLength) throw new Error(`Voice asset response was empty: ${url}`);
  return new Blob(chunks, { type: contentType });
}
