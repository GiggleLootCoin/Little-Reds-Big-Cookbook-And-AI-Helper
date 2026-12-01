# Little Red’s Big Cookbook With Built In AI Helper

By **LittleRedBigSmile**.

A responsive, installable ingredient-led cookbook with Red’s AI companion.

## Included
- Browse recipes by dish, region and ingredient.
- Find dishes using the full ingredient lists, with whole-word matching, regional synonyms and common alternatives such as aubergine/eggplant, courgette/zucchini, coriander/cilantro, spring/green onions, chickpeas/garbanzo beans and mince/ground beef; no day-by-day meal plan.
- Every recipe includes a practical chef’s note, two useful budget/substitution suggestions and a cautious screen for all 14 UK-regulated allergen groups when named in the ingredient list. Dried apricots are flagged for a possible sulphite label check. This is not a guarantee: always verify compound-product labels and cross-contamination warnings.
- Scale ingredient quantities, convert kitchen measurements and follow practical instructions.
- Chat with the built-in hosted AI companion; no separate model download, API key, Google account or paid subscription is required.
- Search the live web for current questions, retrieve real search-result excerpts from multiple independent providers, and show clickable source links. A supplied webpage URL can be opened directly.
- Generate original images from text prompts and save creations to the device gallery.
- Ask questions about photos from the phone camera or gallery, including ingredient identification and label reading.
- Save recipes and keep chat history locally in the browser.
- Read replies aloud, use hands-free browser speech input, automatically suggest a language from device settings and clearly detect several common writing systems/languages; choose from 30 supported reply languages and voices actually exposed by the device.
- Install as a Progressive Web App on supported Android browsers; the cookbook shell and previously loaded assets are cached for offline access.
- Keep recipes, saved items and chat history in the browser on that device; they do not automatically sync between devices.

## AI, web search and image generation
The companion first tries Kilo's anonymous free-model router, then Vexa AI's multi-provider chat endpoint, then Pollinations. Kilo documents anonymous access to free models with an IP-based limit of 200 requests per hour; its selected model pool can change, and some upstream providers may log prompts or use them to improve services. Do not submit confidential information. Live web browsing first tries Tavily's keyless Search API, then falls back to Jina Reader fetching DuckDuckGo, Brave Search, Bing and Google result pages in parallel. Search-result links are normalised to their destination URLs and the retrieved excerpts are passed to the AI for a sourced answer. A supplied webpage URL is read directly through Jina Reader. If a page cannot be read, the app labels it as an unreadable page and only supplies the search excerpt; it must not claim to have read that page. Image creation first uses Vexa AI's image endpoint and retrieves the generated image through its image proxy; Pollinations is the fallback. These are third-party free services, not infrastructure owned by LittleRedBigSmile: availability, provider routing, response speed, safety filters and per-IP rate limits can change. This provider rotation improves resilience but does not make cloud inference unlimited or guaranteed. No anonymous service can promise unlimited or uninterrupted use. The app reports provider failures instead of pretending a request succeeded.

Ordinary AI chat, live web research, photo analysis and image generation require an internet connection and use third-party community services. There is no local model download or private server. If providers are unavailable or rate-limited, the app explains that and offers only its clearly labelled limited offline kitchen helper.

## Privacy
Recipe saves, chat history and generated gallery copies are stored locally in the user's browser. When hosted AI is used, up to the latest 24 chat messages are sent to the AI provider so it can answer with conversation context. Live web search sends the current search query to Tavily and passes returned source summaries to the AI provider. Image-generation prompts are sent to the image provider. Do not enter passwords, payment details or other sensitive information. When you choose photo analysis, the resized photo and your question are sent to the external Vexa AI visual-analysis service. Do not upload private, sensitive or identifying images.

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
