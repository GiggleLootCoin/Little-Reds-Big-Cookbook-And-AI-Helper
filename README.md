# Little Red’s Big Cookbook And AI Helper

**Created by LittleRedBigSmile**

A phone-first, installable cookbook and general-purpose AI Helper. The cookbook is ingredient-led: enter what you have and discover dishes you can make. It is not a day-by-day meal plan.

## What is included

- A responsive cookbook with recipe browsing, food photography, cuisine/region categories and ingredient search.
- Ingredient matching across full ingredient lists, whole words, common regional names and alternatives (for example aubergine/eggplant, courgette/zucchini and coriander/cilantro).
- Personal recipe filters for ingredients a person likes or wants to avoid, saved locally on that device and easy to clear.
- Detailed recipes with metric quantities, preparation and cooking times, numbered methods and chef’s notes.
- Adjustable servings and kitchen measurement conversions.
- Red’s AI Helper, a general-purpose assistant for cooking, calculations, everyday questions, learning, creativity and problem-solving.
- Live web search for current information, with clickable source links when search results are successfully retrieved.
- Photo analysis for selected camera/gallery images, including ingredient identification and label reading.
- AI image creation through community providers, with successful creations saved to the local gallery. Providers may be rate-limited or unavailable; the app reports failures rather than pretending.
- Saved favourites, a personal Recipe Box, editable personal recipes, collections and JSON backup.
- Local chat history and saved memory features.
- Downloadable Piper neural voice packs with expanded British and American English choices plus Spanish, French, German, Italian, Dutch, Hindi, Arabic, Portuguese, Russian and Swedish options where a matching model is available. Compatible voices already installed on the device are discovered and selectable through the browser speech engine.
- Browser speech recognition and hands-free turn-taking where supported by the browser and Android device.
- Installable Progressive Web App support on compatible browsers. The app shell and previously cached assets may be available offline; online AI, search and image services require an internet connection.

## AI services and availability

The app uses the private Supabase `cookbook-ai` Edge Function as its hosted AI gateway. The function uses Gemini when the private `GEMINI_API_KEY` secret is available in Supabase. If it is not configured or cannot answer, the app uses available community AI fallbacks. Free/community services can change, impose limits, queue requests or become unavailable; uninterrupted or unlimited AI access is not promised.

Live web search is a separate retrieval step. Search results are passed to the assistant and shown as clickable sources. If search fails, the app reports that rather than inventing sources.

Photo analysis uses the Supabase function and a community vision fallback. Image creation uses community image providers. Their availability and terms are controlled by those providers.

No conversational AI model is downloaded to the phone. Piper is a separate speech system: the selected voice model is downloaded on first use and speech is generated locally in the browser after the model and runtime are available.

## Privacy and data

- Favourites, personal recipes, liked/avoided ingredient preferences, chat history, saved memories and gallery copies are stored in the browser on the current device. They do not automatically synchronise between devices.
- Back up personal recipes before clearing browser data or changing devices.
- When hosted AI is used, up to the latest 24 chat messages may be sent to the active AI provider for context.
- Live search sends the search query to public search services.
- Photo analysis sends the selected resized photo and question to the configured vision provider.
- Image creation sends the written prompt to the selected image provider.
- Piper speech is synthesised locally after the selected voice model and speech runtime have been downloaded. Device voice selection discovers the voices exposed by Android/browser speech services; available voices and quality depend on what is installed on the device. Speech recognition depends on Android/browser services.
- Third-party providers process information sent to them under their own terms. Do not submit passwords, payment details, confidential material or private photographs.
- Account registration and sign-in are handled by Supabase Auth. The app stores the account profile name in the cookbook database; favourites, personal recipes, ingredient preferences, chat history, saved memories and gallery copies remain on the current browser/device and do not automatically synchronise. There is no cross-device sync.

AI can make mistakes. Do not rely on it as the sole authority for allergy, medical, legal or critical food-safety decisions; verify important information with authoritative sources.

## Creator and contact

This is my personal project. I’m **LittleRedBigSmile**, and I create and look after the cookbook myself. There is no company or support team behind it.

Creator credit: **LittleRedBigSmile**

YouTube About: https://www.youtube.com/@little-red-big-smile/about

For cookbook questions, issues or suggestions, use the **About** section of my YouTube channel. I also share my other work there.

## Build and validation

Requirements: Node.js 20 or newer.

```sh
npm install
npm test
npx tsc --noEmit
npm run build
```

The GitHub Actions workflows run the automated tests, TypeScript check, production build, live search check, Supabase health check and GitHub Pages deployment.

## Language access and on-device voice

The page translation control uses Google's website translation service and offers commonly selected languages. The Listen in This Language control reads the translated page text using a matching text-to-speech voice already available in the visitor's browser or Android device. Translation requires an internet connection; spoken playback requires a matching device voice. Embedded third-party media, including YouTube audio, is not automatically dubbed.

AI and Live Voice use the selected conversation language. Voice playback uses browser/Android speech synthesis only; the cookbook does not download large voice models.

The Save & Help page includes separate, confirmation-protected controls for clearing chat history, cookbook favourites, personal recipes, saved memories, the image gallery, ingredient preferences and the saved voice choice. Each control affects only its own local category.
