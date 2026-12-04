import * as piper from '@mintplex-labs/piper-tts-web';

const engine = piper as any;
const post = (message: any, transfer?: Transferable[]) => (self as any).postMessage(message, transfer);
self.addEventListener('message', async (event: MessageEvent<any>) => {
  const message = event.data || {};
  try {
    if (message.type === 'voices') {
      const voices = await engine.voices();
      post({ type: 'voices', voices: Array.isArray(voices) ? voices : Object.values(voices || {}) });
    } else if (message.type === 'stored') {
      const voiceIds = await engine.stored();
      post({ type: 'stored', voiceIds });
    } else if (message.type === 'download') {
      await engine.download(message.voiceId, (progress: any) => post({ type: 'progress', task: 'download', progress }));
      post({ type: 'downloaded', voiceId: message.voiceId });
      const voiceIds = await engine.stored();
      post({ type: 'stored', voiceIds });
    } else if (message.type === 'speak') {
      const audio: Blob = await engine.predict({ text: message.text, voiceId: message.voiceId }, (progress: any) => post({ type: 'progress', task: 'synthesis', progress }));
      const buffer = await audio.arrayBuffer();
      post({ type: 'audio', buffer }, [buffer]);
    }
  } catch (error) {
    post({ type: 'error', message: error instanceof Error ? error.message : 'The Piper neural voice could not complete.' });
  }
});
