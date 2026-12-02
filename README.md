# Little Red’s Big Cookbook With Built In AI Helper

By **LittleRedBigSmile**.

A responsive, installable ingredient-led cookbook with Red’s AI companion.

## Included
- Browse recipes by dish, region and ingredient.
- Find dishes using the full ingredient lists, with whole-word matching, regional synonyms and common alternatives such as aubergine/eggplant, courgette/zucchini, coriander/cilantro, spring/green onions, chickpeas/garbanzo beans and mince/ground beef; no day-by-day meal plan.
- Recipes include practical chef’s notes, detailed ingredients and clear cooking methods.
- Scale ingredient quantities, convert kitchen measurements and follow practical instructions.
- Chat with the built-in hosted AI companion; no separate model download, API key, Google account or paid subscription is required.
- Generate original images from text prompts and save creations to the device gallery.
- Ask questions about photos from the phone camera or gallery, including ingredient identification and label reading.
- Save recipes and keep chat history locally in the browser.
- Read replies aloud, use hands-free browser speech input, choose from the original reply-language options and select voices actually exposed by the device.
- Install as a Progressive Web App on supported Android browsers; the cookbook shell and previously loaded assets are cached for offline access.
- Keep recipes, saved items and chat history in the browser on that device; they do not automatically sync between devices.

## AI companion and image generation
The companion provides general conversation, ingredient-led recipe ideas, cooking calculations, substitutions, practical instructions and creative help. It uses hosted AI models with a built-in local kitchen-help fallback. Image creation uses the available image-generation providers. The app does not include live web search or advertise it as a companion feature.

Hosted AI chat, photo analysis and image generation use online services. The companion also includes a local fallback for basic kitchen help. No model download or user-managed API key is needed.

## Privacy
Recipe saves, chat history and generated gallery copies are stored locally in the user's browser. When hosted AI is used, up to the latest 24 chat messages are sent to the AI provider so it can answer with conversation context. Image-generation prompts are sent to the image provider. When you choose photo analysis, the resized photo and your question are sent to the external Vexa AI visual-analysis service.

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
