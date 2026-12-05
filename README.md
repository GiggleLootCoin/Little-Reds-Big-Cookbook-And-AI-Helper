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
- Live web search uses free, keyless DuckDuckGo, Wiby and Search My Site providers. The app tries all available providers; upstream provider limits and availability still apply. If every provider blocks or fails, the assistant marks the answer as not live-verified.
- Photo analysis from a camera/gallery image selected by the visitor. The selected image is resized before it is sent for analysis; the camera is not continuously streamed to the AI.
- AI image creation uses AI Horde's anonymous volunteer network. It requires no account, API key, paid credits or payment card. Anonymous requests have the lowest queue priority, so generation may take several minutes or longer, and can be unavailable during high demand.
- Local favourites, personal recipes, chat history, saved memories and an image gallery, with separate controls for clearing these categories.
- Cloud neural voice playback powered by Gemini TTS. Voices are generated online and work across supported devices without downloading or storing voice packs.
- Hands-free turn-taking with cloud-generated spoken replies where the browser supports speech recognition and the visitor grants microphone permission.
- A page translation control powered by Google’s website translation service, plus spoken page reading through cloud neural TTS.
- YouTube playlists in a movable player. Playback begins only when the visitor opens and plays the player.
- Dish-specific recipe photography, regional food images and an in-app photo credits/licences page and a public reference shelf linking to WHO, NHS, Food Standards Agency and RHS guidance. Personal recipes do not borrow an unrelated stock photograph.
- Installable Progressive Web App support on compatible browsers. The app shell and previously cached assets may be available offline; AI, search, translation and image services require an internet connection.

## Expanded food idea library

The inspiration library currently contains **225 distinct idea starters** across 57 meals and savoury dishes, 71 bakes and sweet treats, 32 chilled and frozen treats, and 65 no-bake ideas. Some no-bake options use a hob or kettle but do not need an oven. These are idea starters, not 222 fully written recipes; the illustrated starter recipes include complete ingredients and methods, and Red’s AI Helper can help turn other ideas into recipes when its online service is available.

## Access and free use

The public cookbook can be browsed without creating an account and is not behind a payment wall. Red’s AI Helper and the cookbook’s main sections are designed to be accessible without requiring visitors to sign in. Hosted AI, photo analysis and search still depend on the configured service providers and their availability. There is no charge to browse or create an account. Third-party AI providers may impose rate limits or become unavailable; the project does not promise unlimited AI capacity.

## AI services and availability

The app uses the private Supabase `cookbook-ai` Edge Function as its hosted AI gateway. The function uses Gemini when the private `GEMINI_API_KEY` secret is available in Supabase. If it is not configured or cannot answer, the app can use available community AI fallbacks.

Live web search uses keyless DuckDuckGo, Wiby and Search My Site providers. If providers are blocked or unavailable, the assistant says so and never invents sources.

Photo analysis uses the Supabase function and available community vision fallbacks. Image creation uses AI Horde's volunteer network; prompts are sent to volunteer workers, anonymous requests may queue, and the service's availability and terms are controlled by AI Horde.

## Voice and language

Spoken replies use the Gemini cloud text-to-speech service through the existing Supabase Edge Function. The selected voice is generated on demand and played as audio in the browser; no voice model is downloaded, installed or stored on the visitor’s phone. The free Google AI Studio tier has usage limits and availability can change. The voice service needs an internet connection.
The page translation control loads Google’s website translation service and offers commonly used languages. Translation requires an internet connection and is subject to the translation provider’s availability. The Listen in This Language control reads translated page text through cloud neural TTS. Embedded third-party media, including YouTube audio, is not automatically translated or dubbed.
The AI request includes the selected conversation language. Cloud speech generation receives the chosen language and voice setting; available languages and the free service allowance are subject to Google’s model support and usage limits.
## Privacy and local storage

- Favourites, personal recipes, liked/avoided ingredient preferences, chat history, saved memories, voice choice and gallery copies are stored in the browser on the current device. They do not automatically synchronise between devices.
- The gallery keeps a limited number of recent generated images to avoid unlimited storage growth.
- Back up personal recipes before clearing browser data or changing devices.
- When hosted AI is used, recent chat messages may be sent to the active AI provider for context.
- Live web search uses keyless DuckDuckGo, Wiby and Search My Site providers. Search results are returned only when a provider supplies real source links.
- Photo analysis sends the selected resized photo and question to the configured vision provider. The camera is not continuously streamed.
- Image creation sends the written prompt to AI Horde's volunteer network. Anonymous use requires no account or key, but has the lowest queue priority and may be slower. No paid image service is configured.
- Browser speech recognition depends on the Android/browser speech-recognition service and microphone permissions. Spoken replies are generated remotely and require an internet connection; no voice model is downloaded to the device.
- Third-party providers process information sent to them under their own terms. Do not submit passwords, payment details, confidential material or private photographs.
- Account registration and sign-in are handled by Supabase Auth. Local cookbook content does not automatically synchronise across devices.

AI answers can be incomplete. Check ingredient labels for allergens and follow clear cooking, cooling and storage instructions. Live search can reach current web sources when the Google grounding provider is available; open cited pages to check their context. If a search fails or reaches its free limit, the assistant will say that current information could not be verified.

## Creator and contact

This is my personal project. I’m **LittleRedBigSmile**, and I create and look after the cookbook myself.

Creator credit: **LittleRedBigSmile**

YouTube About: https://www.youtube.com/@Little-Red-Big-Smile/about

For cookbook questions, issues or suggestions, use the **About** section of my YouTube channel.

## Build and validation

Requirements: Node.js 20 or newer.

```sh
npm install
npm test
npx tsc --noEmit
npm run build
```

The push workflow runs automated tests, TypeScript checks, production builds and GitHub Pages deployment. The manual validation workflow includes optional live-provider smoke checks.


## Guest AI, section photography and installation

- The public cookbook, Red’s AI Helper, voice controls and device-local recipe tools are available without creating an account. Signing in is optional.
- Online AI tries the configured Supabase/Gemini route first, then the available free community AI providers in sequence. Gemini is temporarily cooled down after quota, service or configuration errors so the app does not repeatedly hit a failing endpoint. Live web search attempts DuckDuckGo, Wiby and Search My Site before the AI writes a current-information answer; only real returned links are cited, and failed searches are clearly marked as not live-verified. If every online AI provider is unavailable, the clearly labelled offline kitchen helper remains available. Provider quotas, network access and volunteer-service availability still apply; unlimited cloud AI cannot be guaranteed by a free service.
- Section photographs for growing, spices, cooking, pantry skills, baking and seasonal knowledge are bundled locally during the build. The build checks that referenced food photographs and the branded SVG app icon exist before publishing.
- Photo credits are generated at `photo-credits.html`. The app can be installed as a browser-based Android app; online AI, web search and image services still require an internet connection.
