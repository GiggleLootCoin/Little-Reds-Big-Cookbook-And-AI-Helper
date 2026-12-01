# Little Red’s Big Cookbook

By **LittleRedBigSmile**.

A responsive, installable ingredient-led cookbook with Red’s AI companion.

## Included
- Browse recipes by dish, region and ingredient.
- Find dishes using ingredients already available; no day-by-day meal plan.
- Scale ingredient quantities, convert kitchen measurements and follow practical instructions.
- Chat with a hosted AI companion, with an optional local RedAI model when downloaded.
- Search the live web for current questions and show source links with researched answers.
- Generate original images from text prompts and save creations to the device gallery.
- Save recipes and keep chat history locally in the browser.
- Read replies aloud, use browser speech input and select supported device voices.
- Install as a Progressive Web App on supported Android browsers.

## AI, web search and image generation
The companion uses a free, anonymous hosted text-generation endpoint when the optional local model is not loaded. Live web searches use Tavily's keyless search access. Image creation uses the legacy no-key Pollinations image endpoint. These are community/free services, not guaranteed infrastructure: availability, response speed, safety filters and rate limits can change. Image generation may need a waiting period between requests, and web search can be temporarily throttled. The app should show a clear error rather than claim a failed request succeeded.

When the optional RedAI model is loaded, ordinary chat can run locally on the device. Web search still needs an internet connection and hosted search service. Image generation also needs an internet connection.

## Privacy
Recipe saves, chat history and generated gallery copies are stored locally in the user's browser. When hosted AI, live web search or image generation is used, the relevant prompt or search query is sent to that external service to perform the request. Do not enter passwords, payment details or other sensitive information. Uploaded photos are not sent by the current photo-analysis feature; photo understanding is not currently available.

## Device notes
The optional local RedAI text model is downloaded from the project's pinned release (about 429 MB) after the user chooses to load it. The first download requires Wi-Fi and sufficient free storage. Response speed and reliability depend on the phone; older or low-memory devices may struggle. Browser speech input and voices vary by Android browser and device.

Do not rely on AI for allergy, medical, legal or critical food-safety decisions. Check important information against authoritative sources.

## Build validation
- Node.js 20 or newer
- `npm install`
- `npm test`
- `npx tsc --noEmit`
- `npm run build`

Saved recipes, chat history and gallery items remain local to each browser and do not automatically synchronise between devices.
