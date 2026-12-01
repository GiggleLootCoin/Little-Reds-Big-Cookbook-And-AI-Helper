# Little Red’s Big Cookbook

By **LittleRedBigSmile**.

A responsive, installable cookbook and local AI companion. The recipe collection, ingredient matching, serving scaling, saved recipes, downloads and kitchen calculations run in the browser.

## Local AI

Text chat uses the fixed RedAI GGUF model through the Wllama browser runtime:
- The model is downloaded once from the project's pinned RedAI release (approximately 429 MB).
- Inference runs on the user's device after the model loads; chat prompts are not sent to a hosted AI provider.
- No Gemini key, paid AI service, AI Horde, volunteer worker or external inference API is used.
- The first model download requires an internet connection and enough free device storage. Keep the cookbook open and use Wi-Fi.
- After the model and runtime assets are available, local text chat can run without an internet connection.

This is a compact local model, not a cloud-scale assistant. Speed and answer quality depend on the device. The model may be slow or may fail to load on devices with limited memory. Do not rely on it for allergy, medical, legal or critical food-safety decisions.

## Capability limits

The current bundled GGUF is text-only. Photo understanding and image generation are intentionally unavailable in this no-API build; the app must not send photos or prompts to community or hosted AI services. The optional web-search control opens a separate search page in the browser; search results are not imported into the AI conversation.

## Cookbook features

- Ingredient-led recipe discovery; no day-by-day meal plan.
- Recipe instructions, metric quantities, serving scaling, kitchen conversions and practical cooking guidance.
- Saved recipes, chat history and gallery data stored locally in the browser.
- Browser speech input/output where supported by the device.
- Responsive PWA layout for Android, iOS, tablets and desktop browsers.

Saved recipes and history are local to each browser and do not automatically synchronise between devices.

## Run locally

- Node.js 20 or newer
- `npm install`
- `npm test`
- `npx tsc --noEmit`
- `npm run build`
- `npm run dev`
