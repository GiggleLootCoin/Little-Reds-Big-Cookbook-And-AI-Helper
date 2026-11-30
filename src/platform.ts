type ApiResult = { data: any };

const endpoint = (import.meta as any).env.VITE_APPWRITE_ENDPOINT?.replace(/\/$/, '');
const projectId = (import.meta as any).env.VITE_APPWRITE_PROJECT_ID;
const functionId = (import.meta as any).env.VITE_APPWRITE_FUNCTION_ID || 'cookbook-ai';

async function postJson(path: string, payload: any): Promise<ApiResult> {
  if (!endpoint || !projectId) {
    throw new Error('The cookbook AI connection is not configured yet. The site owner must finish the Appwrite setup.');
  }
  const response = await fetch(`${endpoint}/functions/${functionId}/executions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Appwrite-Project': projectId,
      'X-Appwrite-Response-Format': '1.0.0',
    },
    body: JSON.stringify({
      body: JSON.stringify({ route: path, payload }),
      async: false,
      method: 'POST',
      path: '/',
      headers: { 'Content-Type': 'application/json' },
    }),
  });
  const execution = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(execution?.message || 'The AI service could not be reached. Please try again.');
  }
  let result: any = {};
  try { result = JSON.parse(execution.responseBody || '{}'); }
  catch { throw new Error('The AI service returned an unreadable response.'); }
  if ((execution.responseStatusCode || 200) >= 400) {
    throw new Error(result?.error || 'The AI service could not complete that request.');
  }
  return { data: result };
}

export const api = {
  async post(path: string, payload: any): Promise<ApiResult> {
    if (!['/api/ask', '/api/ask-image', '/api/generate-image'].includes(path)) {
      throw new Error('That feature is not available.');
    }
    return postJson(path, payload);
  },
};

export const image = {
  async resizeIfNeeded(file: File, options: any = {}) {
    const max = options.maxDimension || 1600;
    const quality = options.quality || 0.82;
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('This browser cannot prepare the photo.');
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob: Blob = await new Promise((resolve, reject) =>
      canvas.toBlob(result => result ? resolve(result) : reject(new Error('Could not resize photo.')), 'image/jpeg', quality)
    );
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
      reader.onerror = () => reject(new Error('Could not read the photo.'));
      reader.readAsDataURL(blob);
    });
    return { data, mimeType: 'image/jpeg' };
  },
};
