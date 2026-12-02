# Little Red’s Big Cookbook With Built In AI Helper

By **LittleRedBigSmile**.

A responsive, installable ingredient-led cookbook with Red’s AI companion.

## Included
- Browse recipes by dish, region and ingredient.
- Find dishes using the full ingredient lists, with whole-word matching, regional synonyms and common alternatives such as aubergine/eggplant, courgette/zucchini, coriander/cilantro, spring/green onions, chickpeas/garbanzo beans and mince/ground beef; no day-by-day meal plan.
- Recipes include practical chef’s notes, detailed ingredients and clear cooking methods.
- Scale ingredient quantities, convert kitchen measurements and follow practical instructions.
- Chat with the built-in Gemini AI companion through the existing private Supabase Edge Function; the Gemini key stays in Supabase and is never shipped in browser code.
- Retrieve live public web results for explicit research and current questions, and include the exact result URLs as clickable sources. If the search service fails, report that honestly.
- Generate original images from text prompts and save creations to the device gallery.
- Ask questions about photos from the phone camera or gallery, including ingredient identification and label reading.
- Save cookbook favourites and create a personal Recipe Box with your own recipes, ingredients, methods, notes and named collections; edit or delete personal entries and export a JSON backup to the device.
- Keep chat history locally in the browser.
- Read the About & Privacy page for current data-flow disclosures and the Feedback page for the creator's YouTube contact route.
- Read replies aloud, use hands-free browser speech input, choose from the original reply-language options and select voices actually exposed by the device.
- Install as a Progressive Web App on supported Android browsers; the cookbook shell and previously loaded assets are cached for offline access.
- Keep cookbook favourites, personal recipes, saved items and chat history in the browser on that device; they do not automatically sync between devices.

## AI companion and image generation
The companion provides general conversation, ingredient-led recipe ideas, cooking calculations, substitutions, practical instructions and creative help. The latest production health check reports that `GEMINI_API_KEY` is not yet visible inside the Supabase Edge Function, despite the secret being present in the dashboard. The app therefore skips Gemini and uses the tested free community AI fallback for chat, live search and photo analysis; the health check will automatically detect Gemini if the secret becomes available later. When the private key is visible, Gemini is the primary AI route through the existing Supabase `cookbook-ai` Edge Function. Live web search is a separate real search step using DuckDuckGo Lite with Bing RSS fallback; the app passes those actual results to the AI and always displays their source URLs. Free/community model routes are fallbacks; if all online routes fail, the app clearly labels its limited local kitchen helper rather than presenting it as full general AI.

Photo understanding sends the resized image and question to the private Supabase Gemini function when its secret is configured. If Gemini is unavailable, the function tries the free NVIDIA Nemotron vision model through Kilo Gateway. NVIDIA's free trial endpoint may log requests and use them to improve its services; users are warned not to upload private or confidential photos. If both services fail, the app reports the failure rather than pretending. Image generation uses community image providers and may be rate-limited or temporarily unavailable; the app reports provider failures rather than inventing a result. No AI model is downloaded to the phone.

## Privacy
Cookbook favourites, personal Recipe Box entries, chat history and generated gallery copies are stored locally in the user's browser. When hosted AI is used, up to the latest 24 chat messages are sent to the AI provider so it can answer with conversation context. Image-generation prompts are sent to the image provider. When you choose photo analysis, the resized photo and question are sent to the existing Supabase Edge Function for Gemini image processing, with the free NVIDIA Nemotron vision service as a fallback when Gemini is unavailable. The NVIDIA free trial endpoint may log requests and use them to improve its services, so do not upload private or confidential photos. Chat messages are sent to the configured AI provider. For live web search, the query is sent to public search providers to retrieve current results and source URLs. Image prompts are sent to the selected community image provider. The private Gemini API key remains stored as a Supabase Edge Function secret, not in this repository or the browser app.

## Device notes
Browser speech input and voices vary by Android browser and device.

Do not rely on AI for allergy, medical, legal or critical food-safety decisions. Check important information against authoritative sources.

## Build validation
- Node.js 20 or newer
- `npm install`
- `npm test` (recipe uniqueness, ingredients, methods, chef notes, photo references, serving scaling and ingredient matching)
- `npx tsc --noEmit`
- `npm run build`

Saved recipes, personal Recipe Box entries, chat history and gallery items remain local to each browser and do not automatically synchronise between devices. Personal recipes can be exported as a JSON backup from My Recipe Box. The current release does not provide encrypted cloud sync or cross-device account storage. The About & Privacy page explains the current data flows and limitations; the Feedback page links to the creator's YouTube channel. Cookbook issues and suggestions can be sent to littleredsbigcookbook@gmail.com; the address is restricted to project-related enquiries.
