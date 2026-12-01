import { answerOffline } from './offline-assistant';
import { askRedAIBrain, isRedAIBrainReady } from './redai-brain';

export const api = {
  async post(path: string, payload: any): Promise<{ data: any }> {
    if (path === '/api/ask') {
      const messages = Array.isArray(payload?.messages) ? payload.messages : [];
      const language = typeof payload?.language === 'string' ? payload.language : 'English (UK)';
      const system = 'You are Red’s Kitchen Companion inside Little Red’s Big Cookbook by LittleRedBigSmile. Be warm, thoughtful, practical and honest. Help with cooking and general everyday questions. Suggest several dishes from ingredients rather than day-by-day meal plans. Use metric quantities by default; explain calculations and assumptions. Never invent live facts, web searches, sources, images or actions. Distinguish facts from uncertainty. For food safety, advise using a clean thermometer and checking current official guidance. Reply in ' + language + '.';
      if (isRedAIBrainReady()) {
        const answer = await askRedAIBrain([{ role: 'system', content: system }, ...messages.filter((m: any) => m?.role !== 'system')]);
        return { data: { answer, mode: 'local-ai' } };
      }
      return { data: { answer: answerOffline(messages, false) + '\n\nThe local AI brain has not been downloaded yet. Load RedAI Brain in the companion panel for generative on-device chat.', mode: 'offline-helper' } };
    }
    if (path === '/api/ask-image') {
      throw new Error('Photo understanding is not included in this private, no-API build. Your photo has not been uploaded.');
    }
    if (path === '/api/generate-image') {
      throw new Error('Image generation is not included in this private, no-API build. No prompt or image was sent to an external service.');
    }
    throw new Error('That feature is not available in the companion.');
  },
};

async function loadImageElement(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    return await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('This browser could not open the selected photo.'));
      image.src = url;
    });
  } finally {
    // Keep the URL alive until the image has loaded; the caller draws it immediately.
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}


export const image = {
  async resizeIfNeeded(file: File, options: any = {}) {
    const max = options.maxDimension || 1280;
    const maxPixels = options.maxPixels || 2000000;
    const quality = options.quality || 0.8;
    let source: CanvasImageSource;
    let sourceWidth = 0;
    let sourceHeight = 0;
    let releaseSource = () => {};
    if (typeof createImageBitmap === 'function') {
      try {
        const bitmap = await createImageBitmap(file);
        source = bitmap;
        sourceWidth = bitmap.width;
        sourceHeight = bitmap.height;
        releaseSource = () => bitmap.close();
      } catch {
        source = await loadImageElement(file);
        sourceWidth = (source as HTMLImageElement).naturalWidth;
        sourceHeight = (source as HTMLImageElement).naturalHeight;
      }
    } else {
      source = await loadImageElement(file);
      sourceWidth = (source as HTMLImageElement).naturalWidth;
      sourceHeight = (source as HTMLImageElement).naturalHeight;
    }
    if (!sourceWidth || !sourceHeight) { releaseSource(); throw new Error('The selected photo could not be decoded.'); }
    const scale = Math.min(1, max / Math.max(sourceWidth, sourceHeight), Math.sqrt(maxPixels / (sourceWidth * sourceHeight)));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(sourceWidth * scale));
    canvas.height = Math.max(1, Math.round(sourceHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) { releaseSource(); throw new Error('This browser cannot prepare the photo.'); }
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    releaseSource();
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
