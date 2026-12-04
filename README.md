# Little Red’s Big Cookbook With AI Helper

**Created by LittleRedBigSmile**

A phone-first, installable cookbook and general-purpose AI helper. The cookbook is ingredient-led: enter what you have and discover dishes you can make. It is not a day-by-day meal plan.

## Included features

- Responsive cookbook with recipe browsing, food photography, cuisine/region categories and ingredient search.
- Ingredient matching across full ingredient lists, common regional names and alternatives (including aubergine/eggplant, courgette/zucchini and coriander/cilantro).
- Liked and avoided ingredient preferences, saved locally on the device.
- Detailed recipes with metric quantities, preparation and cooking times, numbered methods, chef’s notes and adjustable servings.
- Kitchen measurement conversions and a personal Recipe Box for creating, editing, saving and backing up recipes.
- Red’s AI Helper for cooking, calculations, everyday questions, learning, creativity and problem-solving.
- Live web search with clickable sources when the search service returns results.
- Photo analysis from a camera/gallery image selected by the visitor. The selected image is resized before it is sent for analysis; the camera is not continuously streamed to the AI.
- AI image creation through community providers, with successful creations optionally saved to the local gallery. Provider availability and rate limits can change.
- Local favourites, personal recipes, chat history, saved memories and an image gallery, with separate controls for clearing these categories.
- Browser speech recognition and speech synthesis where supported by the browser and Android device. Available voices are supplied by the device/browser; the app does not require downloadable voice-model packs.
- Hands-free turn-taking where the browser supports speech recognition and the visitor grants microphone permission.
- A page translation control powered by Google’s website translation service, plus spoken page reading using a matching voice already available on the device.
- YouTube playlists in a movable player. Playback begins only when the visitor opens and plays the player.
- Installable Progressive Web App support on compatible browsers. The app shell and previously cached assets may be available offline; AI, search, translation and image services require an internet connection.

## AI services and availability

The app uses the private Supabase `cookbook-ai` Edge Function as its hosted AI gateway. The function uses Gemini when the private `GEMINI_API_KEY` secret is available in Supabase. If it is not configured or cannot answer, the app can use available community AI fallbacks.

Live web search is a separate retrieval step. Search results are passed to the assistant and shown as clickable sources. If search fails, the app should report that rather than invent sources.

Photo analysis uses the Supabase function and an available community vision fallback. Image creation uses community image providers. Their availability, limits and terms are controlled by those providers. Uninterrupted or unlimited AI access is not promised.

## Voice and language

The app uses browser/Android speech recognition and speech synthesis rather than downloading large speech models. The available voices and languages depend on the voices exposed by the visitor’s device or browser. A matching voice may need to be enabled in Android text-to-speech settings.

The page translation control loads Google’s website translation service and offers commonly used languages. Translation requires an internet connection and is subject to the translation provider’s availability. The Listen in This Language control reads page text using a matching device/browser speech voice. Embedded third-party media, including YouTube audio, is not automatically translated or dubbed.

The AI request includes the selected conversation language. The AI provider must support that language for the response to be reliable; speech playback also depends on a matching device voice.

## Privacy and local storage

- Favourites, personal recipes, liked/avoided ingredient preferences, chat history, saved memories, voice choice and gallery copies are stored in the browser on the current device. They do not automatically synchronise between devices.
- The gallery keeps a limited number of recent generated images to avoid unlimited storage growth.
- Back up personal recipes before clearing browser data or changing devices.
- When hosted AI is used, recent chat messages may be sent to the active AI provider for context.
- Live search sends the search query to public search services.
- Photo analysis sends the selected resized photo and question to the configured vision provider. The camera is not continuously streamed.
- Image creation sends the written prompt to the selected image provider.
- Speech recognition and speech synthesis depend on Android/browser services and their permissions.
- Third-party providers process information sent to them under their own terms. Do not submit passwords, payment details, confidential material or private photographs.
- Account registration and sign-in are handled by Supabase Auth. Local cookbook content does not automatically synchronise across devices.

AI can make mistakes. Do not rely on it as the sole authority for allergy, medical, legal or critical food-safety decisions; verify important information with authoritative sources.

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
