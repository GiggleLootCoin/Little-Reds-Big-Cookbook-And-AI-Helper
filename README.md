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
- Vexa image generation is attempted first. If it fails, visitors can explicitly opt in to AI Horde's free anonymous volunteer-worker queue; the prompt is sent to workers and the service may retain prompt and usage records under its privacy policy. Anonymous requests have the lowest queue priority and may take time. If the visitor leaves the option off, the app offers FreeWebImage as a separate external alternative. FreeWebImage currently offers one free generation daily, with additional generations subject to its current terms. No paid image service is configured.
- Local favourites, personal recipes, chat history and an image gallery, plus saved AI memories. Guest memories stay on the current device; signed-in members' memories sync privately to their account and can be reviewed or deleted.
- Optional member accounts with a unique editable username, editable display name, private profile picture upload, sign-in, sign-out and password reset. Member profiles are stored in Supabase with per-user row security; avatar files are held in a private bucket and delivered through short-lived signed image links.
- Spoken replies use online neural voice generation with a built-in phone/browser speech fallback where supported. Visitors do not download a voice pack or install a separate app.
- Hands-free turn-taking with cloud-generated spoken replies where the browser supports speech recognition and the visitor grants microphone permission.
- A page translation control powered by Google’s website translation service, plus spoken page reading through an available online neural voice or built-in phone/browser speech.
- YouTube playlists in a movable player. Playback begins only when the visitor opens and plays the player.
- Dish-specific recipe photography, regional food images and an in-app photo credits/licences page and a public reference shelf linking to WHO, NHS, Food Standards Agency and RHS guidance. Personal recipes do not borrow an unrelated stock photograph.
- Installable Progressive Web App support on compatible browsers. The winter fireplace is bundled as a 30-frame animated GIF with an infinite loop and is checked during every production build. The app shell and previously cached assets may be available offline; AI, search, translation and image services require an internet connection.

## Expanded food idea library

The inspiration library currently contains **225 distinct idea starters** across 57 meals and savoury dishes, 71 bakes and sweet treats, 32 chilled and frozen treats, and 65 no-bake ideas. Some no-bake options use a hob or kettle but do not need an oven. These are idea starters, not 225 fully written recipes; the illustrated starter recipes include complete ingredients and methods, and Red’s AI Helper can help turn other ideas into recipes when its online service is available.

## Access and free use

The public cookbook can be browsed without creating an account and is not behind a payment wall. Red’s AI Helper and the cookbook’s main sections are designed to be accessible without requiring visitors to sign in. Hosted AI, photo analysis and search still depend on the configured service providers and their availability. There is no charge to browse or create an account. Third-party AI providers may impose rate limits or become unavailable; the project does not promise unlimited AI capacity.

## AI services and availability

The app uses the private Supabase `cookbook-ai` Edge Function as its hosted AI gateway. The function uses Gemini when the private `GEMINI_API_KEY` secret is available in Supabase. If Gemini is unavailable or its free quota is exhausted, the Edge Function now falls back server-side to Vexa's multi-turn `/chat` endpoint using Vexa's default `vexa` model, routed through its DeepAI provider, preserving conversation history and system instructions. The browser has the same free fallback as a second recovery path. Daily Gemini quota exhaustion is remembered across page refreshes so the app stops repeatedly calling a model whose allowance is spent. If all online providers are unavailable, the clearly labelled offline kitchen helper remains available.

Live web search uses keyless DuckDuckGo, Wiby and Search My Site providers. If providers are blocked or unavailable, the assistant says so and never invents sources.

Photo analysis uses the Supabase function and Gemini. Image creation first tries Vexa AI; if it fails, an explicitly enabled AI Horde community fallback may be used. Otherwise the user can open FreeWebImage with the prompt prefilled. Each external service's own terms, limits and retention apply.

## Voice and language

Spoken replies use online neural TTS when available, with the phone or browser's built-in speech engine as a fallback where supported. No voice pack download or separate app installation is required. Online neural voices need internet access and are subject to provider availability, free quotas and data-use terms. The built-in speech fallback uses only voices already exposed by the visitor's browser or device; availability and sound quality vary by device and language.
The page translation control loads Google’s website translation service and offers commonly used languages. Translation requires an internet connection and is subject to the translation provider’s availability. The Listen in This Language control uses the selected online neural voice or the built-in browser voice where supported. Elder and Younger Futhark selections are written visually and are not spoken. Embedded third-party media, including YouTube audio, is not automatically translated or dubbed.
The AI request includes the selected conversation language. Online neural voices and the built-in browser voice support only the languages exposed by their providers or device; some languages may remain text-only.
## Privacy and local storage

- Favourites, personal recipes, liked/avoided ingredient preferences, chat history, voice choice and gallery copies are stored in the browser on the current device. They do not automatically synchronise between devices. Guest AI memories are also local; signed-in AI memories sync to a private account table protected by row-level security.
- The gallery keeps a limited number of recent generated images to avoid unlimited storage growth.
- Back up personal recipes before clearing browser data or changing devices.
- When hosted AI is used, recent chat messages may be sent to the active AI provider for context.
- Live web search attempts the keyless DuckDuckGo, Wiby, Search My Site and Bing RSS providers. Search results are returned only when a provider supplies real source links.
- Photo analysis sends the selected resized photo and question to the configured vision provider. The camera is not continuously streamed.
- Image creation tries Vexa AI's no-key endpoint. With explicit consent, a free anonymous AI Horde fallback is tried next; without consent, the app opens FreeWebImage with the prompt carried across. AI Horde requests go to volunteer workers and may be retained under its privacy policy. No paid image service is configured.
- Browser speech recognition depends on the Android/browser speech-recognition service and microphone permissions. Spoken replies use an online neural voice or a voice already built into the device/browser; no voice download is required. AI responses and live web search still require an internet connection.
- Third-party providers process information sent to them under their own terms. Do not submit passwords, payment details, confidential material or private photographs.
- Account registration, sign-in and password recovery are handled by Supabase Auth. Member usernames, private profile pictures and saved AI memories are stored online and tied to each account. AI memory rows are readable, writable and deletable only by their owner. Favourites, personal recipes, ingredient preferences, chat history and other cookbook saves remain on the current device and do not automatically synchronise across devices yet.

AI answers can be incomplete. Check ingredient labels for allergens and follow clear cooking, cooling and storage instructions. Live search can reach current web sources when the Google grounding provider is available; open cited pages to check their context. If a search fails or reaches its free limit, the assistant will say that current information could not be verified.

## Creator and contact

This is my personal project. I’m **LittleRedBigSmile**, and I create and look after the cookbook myself.

Creator credit: **LittleRedBigSmile**

YouTube About: https://m.youtube.com/channel/UCESaIz5i9XJp1Gk7OV_l28g

For cookbook questions, issues or suggestions, use **Report an Issue** inside the app. Messages go to the private Developer inbox; include an email only if you would like a reply.


## Community moderation and member images

- Only the designated LittleRedBigSmile account can access the moderation centre. The database enforces a single moderator.
- Members may upload a profile picture and kitchen banner using JPG, PNG or WebP images up to 5 MB. Any appropriate image is welcome; new uploads remain private until reviewed.
- The moderator can approve or reject pending images, review community reports, temporarily restrict accounts, and lift restrictions.
- Restricted members can still upload a corrected image for review and send a private message to the Developer. Normal profile edits and community interactions remain blocked until the restriction is lifted.
- The **Report an Issue** form sends messages to the private in-app Developer inbox; messages are not published on the community wall.
- Database migrations are versioned in `supabase/migrations` and kept aligned with the connected Supabase project.


## Build and validation

Requirements: Node.js 20 or newer.

```sh
npm install
npm test
npx tsc --noEmit
npm run build
```

The push workflow runs automated tests, TypeScript checks, production builds and GitHub Pages deployment. Live-provider smoke checks are deliberately opt-in to protect free quotas: `[ai-fallback-smoke]` checks a real guest AI reply through Gemini or Vexa and the Vexa multi-turn provider, `[live-smoke]` checks guest AI and live search, `[tts-smoke]` checks cloud voice, `[image-smoke]` checks the built-in image provider, and `[horde-smoke]` checks the consent-based AI Horde fallback.


## Guest AI, section photography and installation

- The public cookbook, Red’s AI Helper, voice controls and device-local recipe tools are available without creating an account. Signing in is optional.
- Online AI tries the configured Supabase/Gemini route first, then the server-side free Vexa multi-turn chat fallback using Vexa's default DeepAI-backed `vexa` model; the browser also has a secondary Vexa recovery path. Live web search attempts the keyless DuckDuckGo, Wiby, Search My Site and Bing RSS providers; availability depends on those providers, and the assistant marks answers as not live-verified whenever search cannot return usable sources. When all online AI providers are unavailable, only the clearly labelled limited offline kitchen helper remains.
- Section photographs for growing, spices, cooking, pantry skills, baking and seasonal knowledge are bundled locally during the build. The build checks that referenced food photographs and the branded SVG app icon exist before publishing.
- Photo credits are generated at `photo-credits.html`. The app can be installed as a browser-based Android app; online AI, web search and image services still require an internet connection.

<!-- Full release smoke-test trigger: [full-smoke] [live-smoke] [tts-smoke] [image-smoke] -->

Release verification is run through the repository's opt-in free-provider smoke checks; unavailable third-party free quotas are reported without switching to paid services.


### Live Chat voice choices

Live Chat offers 30 online Gemini neural voice presets and a built-in phone/browser speech option. Gemini cloud speech sends reply text to Google for audio generation; free-tier quotas and provider data-use terms apply, and a key attached to paid billing can incur charges. If online speech generation is unavailable, the app may use a voice already built into the visitor's browser or device. No voice pack download is required. Cloud neural voice playback still requires a live provider check and a real-device listening check; a successful static build alone cannot confirm that audio reaches a visitor.
