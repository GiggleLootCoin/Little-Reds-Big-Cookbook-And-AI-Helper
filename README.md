# Little Red’s Big Cookbook

By **LittleRedBigSmile**.

A responsive, installable ingredient-led cookbook with a private, optional on-device AI companion.

## Included
- Browse recipes by dish, region and ingredient.
- Find dishes using ingredients already available; no day-by-day meal plan.
- Scale ingredient quantities, convert kitchen measurements and follow practical instructions.
- Save recipes and keep chat history locally in the browser.
- Read replies aloud, use browser speech input and select supported device voices.
- Keep previously saved gallery images on the device.
- Install as a Progressive Web App on supported Android browsers.

## Private local AI
The optional RedAI text model runs on the device through the bundled Wllama WebAssembly runtime. It is downloaded once from the project's pinned RedAI release (about 429 MB) after the user chooses to load it. The first download requires Wi-Fi and sufficient free storage. Chat prompts are not sent to a hosted AI service.

Until the model is loaded, the cookbook provides a smaller deterministic offline kitchen helper for ingredient ideas, conversions, recipe scaling and cooking guidance. That helper is not generative AI.

This is a compact local model, not a cloud-scale assistant. Response speed and reliability depend on the phone. The model may be slow or fail to load on devices with limited memory. Do not rely on AI for allergy, medical, legal or critical food-safety decisions.

## Not included in this no-API edition
- Live web search or automatic web research.
- Photo understanding.
- New AI image generation.

These capabilities would require external services or a separate on-device vision/image model. The app does not pretend they work, and it does not send photos or prompts to community AI workers.

## Build validation
- Node.js 20 or newer
- `npm install`
- `npm test`
- `npx tsc --noEmit`
- `npm run build`

Saved recipes, chat history and gallery items remain local to each browser and do not automatically synchronise between devices.
