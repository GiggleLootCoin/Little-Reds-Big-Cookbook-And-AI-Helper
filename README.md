# Little Red’s Big Cookbook And AI Helper

**Created by LittleRedBigSmile**

A phone-first, installable cookbook and general-purpose AI helper. The cookbook is ingredient-led: enter what you have and discover dishes you can make. It is not a day-by-day meal plan.

## Included features

- Responsive cookbook with recipe browsing, food photography, cuisine/region categories and ingredient search.
- Dedicated Grow Your Own section with 16 practical guides: windowsill herbs, spring onions, salad leaves, tomatoes, potatoes, garlic, herb cuttings, composting, seed saving, seasonal growing and pollinator-friendly pest care.
- Expanded knowledge library: Ingredient Encyclopedia, Seasonal Kitchen, Little Red’s Kitchen Almanac & Wisdom, Flavour Lab, budget know-how, storage, food safety, baking and troubleshooting.
- A substantial original Laughs section with Daily Crumb jokes, The Roasting Tray, sketches and longer comedy pieces.
- Dedicated Tips & How To’s library with practical step-by-step guides and Did You Know facts.
- Ingredient matching across full ingredient lists, common regional names and alternatives (including aubergine/eggplant, courgette/zucchini and coriander/cilantro).
- Liked and avoided ingredient preferences, saved locally on the device.
- Detailed recipes with metric quantities, preparation and cooking times, numbered methods, chef’s notes and adjustable servings.
- Kitchen measurement conversions and a personal Recipe Box for creating, editing, saving and backing up recipes.
- Red’s AI Helper for cooking, calculations, everyday questions, learning, creativity and problem-solving.
- Live in-app web search is currently unavailable in the free-only deployment. The assistant must mark current answers as not live-verified; no paid Google Search grounding calls are made.
- Photo analysis from a camera/gallery image selected by the visitor. The selected image is resized before it is sent for analysis; the camera is not continuously streamed to the AI.
- AI image creation is currently unavailable: Vexa’s image endpoint is returning errors, and paid Pollinations generation is deliberately disabled to avoid spending. No paid image requests are made. The app reports this rather than showing a broken image.
- Local favourites, personal recipes, chat history, saved memories and an image gallery, with separate controls for clearing these categories.
- Free Piper neural voice packs with dynamic voice discovery, one-time installation and local model storage. Spoken replies do not rely on Android’s built-in text-to-speech voices.
- Hands-free turn-taking with Piper spoken replies where the browser supports speech recognition and the visitor grants microphone permission.
- A page translation control powered by Google’s website translation service, plus spoken page reading with a matching installed Piper voice where one is available.
- YouTube playlists in a movable player. Playback begins only when the visitor opens and plays the player.
- Dish-specific recipe photography, regional food images and an in-app photo credits/licences page and a public reference shelf linking to WHO, NHS, Food Standards Agency and RHS guidance. Personal recipes do not borrow an unrelated stock photograph.
- Installable Progressive Web App support on compatible browsers. The app shell and previously cached assets may be available offline; AI, search, translation and image services require an internet connection.

## Expanded food idea library

The inspiration library currently contains **225 distinct idea starters** across 57 meals and savoury dishes, 71 bakes and sweet treats, 32 chilled and frozen treats, and 65 no-bake ideas. Some no-bake options use a hob or kettle but do not need an oven. These are idea starters, not 222 fully written recipes; the illustrated starter recipes include complete ingredients and methods, and Red’s AI Helper can help turn other ideas into recipes when its online service is available.

## Access and free use

The public cookbook can be browsed without creating an account and is not behind a payment wall. Red’s AI Helper and the cookbook’s main sections are designed to be accessible without requiring visitors to sign in. Hosted AI, photo analysis and search still depend on the configured service providers and their availability. There is no charge to browse or create an account. Third-party AI providers may impose rate limits or become unavailable; the project does not promise unlimited AI capacity.

## AI services and availability

The app uses the private Supabase `cookbook-ai` Edge Function as its hosted AI gateway. The function uses Gemini when the private `GEMINI_API_KEY` secret is available in Supabase. If it is not configured or cannot answer, the app can use available community AI fallbacks.

Live web search is not currently connected. Google Search grounding for Gemini 3.x is not included on the free API tier, so the app deliberately does not make paid search requests. The assistant explains this limitation and must not invent sources.

Photo analysis uses the Supabase function and an available community vision fallback. Image creation uses community image providers. Their availability, limits and terms are controlled by those providers. Uninterrupted or unlimited AI access is not promised.

## Voice and language

Spoken replies use free Piper neural voice packs discovered by the app. Choose a voice and install it once; its model is stored locally in this browser on this device. The first medium-quality voice download is usually around 60–80 MB. Once installed, the model can be reused without downloading it again. The app filters out the restricted Alan model and Kathleen-named voices.

Microphone input still depends on browser speech recognition and microphone permission. Android and browser support can vary, so hands-free turn-taking must be confirmed on the actual device.

The page translation control loads Google’s website translation service and offers commonly used languages. Translation requires an internet connection and is subject to the translation provider’s availability. The Listen in This Language control reads page text with a matching installed Piper voice where available. Some translated languages may not have a compatible Piper voice. Embedded third-party media, including YouTube audio, is not automatically translated or dubbed.

The AI request includes the selected conversation language. The AI provider must support that language for the response to be reliable; spoken playback also requires a compatible Piper voice model.
## Privacy and local storage

- Favourites, personal recipes, liked/avoided ingredient preferences, chat history, saved memories, voice choice and gallery copies are stored in the browser on the current device. They do not automatically synchronise between devices.
- The gallery keeps a limited number of recent generated images to avoid unlimited storage growth.
- Back up personal recipes before clearing browser data or changing devices.
- When hosted AI is used, recent chat messages may be sent to the active AI provider for context.
- Live search sends the search query to public search services.
- Photo analysis sends the selected resized photo and question to the configured vision provider. The camera is not continuously streamed.
- Image creation sends the written prompt to the selected image provider.
- Microphone speech recognition depends on Android/browser services and their permissions. Piper voice models are downloaded from the public model source and stored locally in this browser.
- Third-party providers process information sent to them under their own terms. Do not submit passwords, payment details, confidential material or private photographs.
- Account registration and sign-in are handled by Supabase Auth. Local cookbook content does not automatically synchronise across devices.

AI answers can be incomplete. Check ingredient labels for allergens and follow clear cooking, cooling and storage instructions. When live research is requested, use the linked source material to inspect the original information.

## Creator and contact

This is my personal project. I’m **LittleRedBigSmile**, and I create and look after the cookbook myself.

Creator credit: **LittleRedBigSmile**

YouTube About: https://www.youtube.com/@little-red-big-smile/about

For cookbook questions, issues or suggestions, use the **About** section of my YouTube channel.

## Build and validation

Requirements: Node.js 20 or newer.

```sh
npm install
npm test
npx tsc --noEmit
npm run build
```

GitHub Actions runs automated tests, TypeScript checks, production builds, provider smoke checks and the GitHub Pages deployment.


## Guest AI, section photography and installation

- The public cookbook, Red’s AI Helper, voice controls and device-local recipe tools are available without creating an account. Signing in is optional.
- Online AI tries the configured Supabase/Gemini route and free provider fallbacks. Live web search is currently unavailable in the free-only build; current answers are explicitly marked as not live-verified. When all online providers are unavailable, only the clearly labelled limited offline kitchen helper remains.
- Section photographs for growing, spices, cooking, pantry skills, baking and seasonal knowledge are bundled locally during the build. The build checks that referenced food photographs and the branded SVG app icon exist before publishing.
- Photo credits are generated at `photo-credits.html`. The app can be installed as a browser-based Android app; online AI, web search and image services still require an internet connection.
