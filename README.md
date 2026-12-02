# Little Red’s Big Cookbook With Built In AI Helper

By **LittleRedBigSmile**.

A responsive, installable ingredient-led cookbook with Red’s AI companion.

## Included
- Browse recipes by dish, region and ingredient.
- Find dishes using the full ingredient lists, with whole-word matching, regional synonyms and common alternatives such as aubergine/eggplant, courgette/zucchini, coriander/cilantro, spring/green onions, chickpeas/garbanzo beans and mince/ground beef; no day-by-day meal plan.
- Recipes include practical chef’s notes, detailed ingredients and clear cooking methods.
- Scale ingredient quantities, convert kitchen measurements and follow practical instructions.
- Chat with the built-in hosted AI companion; no separate model download, API key, Google account or paid subscription is required.
- Search the live web for current questions using multiple public search engines, retrieve readable webpage text where publishers permit it, and show clickable source links. A supplied webpage URL can be opened directly. No API key, search account, private gateway or user setup is required.
- Generate original images from text prompts and save creations to the device gallery.
- Ask questions about photos from the phone camera or gallery, including ingredient identification and label reading.
- Save recipes and keep chat history locally in the browser.
- Read replies aloud, use hands-free browser speech input, choose from the original reply-language options and select voices actually exposed by the device.
- Install as a Progressive Web App on supported Android browsers; the cookbook shell and previously loaded assets are cached for offline access.
- Keep recipes, saved items and chat history in the browser on that device; they do not automatically sync between devices.

## AI, web search and image generation
The companion first tries Kilo's anonymous free-model router, then Vexa AI's multi-provider chat endpoint, then Pollinations. Kilo's anonymous free access is subject to IP-based limits and its selected model pool can change; some upstream providers may log prompts or use them to improve services. Do not submit confidential information. Live web research uses six public search-engine routes (Google, Bing, DuckDuckGo, Brave Search, Yahoo and Mojeek), retrieved through Jina Reader without an API key. Results from the available engines are combined and deduplicated; the strongest pages are then read through Reader where the publisher permits it. A supplied webpage URL is read directly through Reader. Pages that cannot be read remain clearly labelled as search excerpts; the assistant must not claim to have read them. Jina documents unauthenticated Reader access at up to 20 requests per minute, while its dedicated Search API is blocked without an API key, so the app deliberately does not use that authenticated endpoint. Image creation first uses Vexa AI's image endpoint and retrieves the generated image through its image proxy; Pollinations is the fallback. These are third-party public services, not infrastructure owned by LittleRedBigSmile. Availability, response speed, provider rules, safety filters, CORS and per-IP limits can change. Multiple routes improve resilience but cannot guarantee unlimited or uninterrupted cloud AI, search or image generation. The app reports provider failures instead of pretending a request succeeded.

Ordinary AI chat, live web research, photo analysis and image generation require an internet connection and use third-party community services. There is no local model download or private server. No API key, paid search account or personal server setup is required. If providers are unavailable or rate-limited, the app explains that and offers only its clearly labelled limited offline kitchen helper.

## Privacy
Recipe saves, chat history and generated gallery copies are stored locally in the user's browser. When hosted AI is used, up to the latest 24 chat messages are sent to the AI provider so it can answer with conversation context. Live web research sends the current search query to the available public search engines through Jina Reader and passes returned source excerpts and any successfully retrieved page text to the AI provider. Image-generation prompts are sent to the image provider. Do not enter passwords, payment details or other sensitive information. When you choose photo analysis, the resized photo and your question are sent to the external Vexa AI visual-analysis service. Do not upload private, sensitive or identifying images.

## Device notes
Browser speech input and voices vary by Android browser and device.

Do not rely on AI for allergy, medical, legal or critical food-safety decisions. Check important information against authoritative sources.

## Build validation
- Node.js 20 or newer
- `npm install`
- `npm test` (recipe uniqueness, ingredients, methods, chef notes, photo references, serving scaling and ingredient matching)
- `npx tsc --noEmit`
- `npm run build`

Saved recipes, chat history and gallery items remain local to each browser and do not automatically synchronise between devices.
