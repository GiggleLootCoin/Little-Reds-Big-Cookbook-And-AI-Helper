Piper browser runtime attribution

- Piper web runtime source is vendored from https://github.com/therealtimex/piper-tts-web (npm package @realtimex/piper-tts-web 1.1.1, MIT).
- Piper phonemizer WASM assets are loaded from @diffusionstudio/piper-wasm 1.0.0 (MIT).
- ONNX Runtime Web 1.22.0 is loaded from its public npm ESM distribution (MIT).
- Voice model: en_GB-cori-medium (Cori), model repository MIT; the source model card identifies the Hi-Fi Multi-Speaker English TTS Dataset (OpenSLR 109), CC BY 4.0, and public-domain LibriVox source recordings. See public/models/piper-cori-model-card.txt for the attribution summary.

The local model-cache URL is deliberately non-routable. Model files are preloaded from this project's GitHub Pages assets into OPFS; the application does not fetch voice models from Hugging Face.
