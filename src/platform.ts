type ApiResult = { data: any };

const functionUrl = (import.meta as any).env.VITE_APPWRITE_FUNCTION_URL?.replace(/\/$/, '');

async function postJson(path: string, payload: any): Promise<ApiResult> {
  if (!functionUrl) {
    throw new Error('The cookbook AI connection is not configured yet. The site owner must finish the Appwrite setup.');
  }
  const response = await fetch(functionUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ route: path, payload }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error || 'The AI service could not complete that request. Please try again.');
  return { data };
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
