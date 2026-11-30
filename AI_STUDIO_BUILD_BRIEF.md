# Little Red’s Big Cookbook — AI Studio Build Brief

Project owner and creator: **LittleRedBigSmile**
Product name: **Little Red’s Big Cookbook With Built In AI Helper**

## Build objective
Import and upgrade this existing repository in Google AI Studio Build mode. Preserve the current cookbook, design identity, recipe collection, ingredient-led discovery, saved recipes, gallery, camera/photo analysis, chat history, responsive layout and working features. Do not replace it with a generic chatbot, a meal planner, or a stripped-down demo.

## Mandatory product behaviour
1. Ingredient-first cooking: users enter or photograph ingredients and receive several dish ideas they can make. Do not create day-by-day meal plans.
2. Full recipe help: reliable quantities, metric conversions, serving scaling, substitutions, timings, temperatures, step-by-step directions, and clear assumptions. Use UK metric units by default, with unit conversion when requested.
3. General companion: answer questions beyond food, help with everyday calculations and instructions, and perform live web research for current information with source links.
4. Multilingual: automatically detect the language of each new message and respond in that language; support language switching at any point. Localise navigation, controls, errors, recipe text and spoken responses as far as practical. Do not limit support to English and Spanish.
5. Voice: offer hands-free speech input with explicit microphone permission, safe start/stop controls, spoken replies, and a selector for available female and other voices. Detect browser/device limitations and explain them honestly; never pretend unsupported speech recognition works.
6. Images: implement genuine server-side image generation using an available supported model and secure server-side credentials. Keep photo upload and image understanding. If image generation is unavailable under the free allowance, show a truthful explanation and do not leave a fake working button.
7. Responsive web app for Android phones, tablets and desktop browsers. Provide installable PWA behaviour where supported.
8. Privacy and safety: keep provider secrets server-side, never expose keys in browser code, explain when photos or messages are sent to an AI provider, and do not claim the AI is always correct.

## Critical technical requirements
- Use Google AI Studio Build's server-side Node runtime for Gemini calls.
- Use the platform's automatically configured server-side GEMINI_API_KEY secret. Do not ask the owner or end users to create, paste, or manage API keys.
- Remove the existing browser-side localStorage API-key prompt and all client-side direct Gemini API calls.
- Implement server routes for chat, image analysis, web-grounded answers and image generation. Validate inputs, handle rate limits and provider errors, and return readable errors.
- Keep the key exclusively on the server. Never place it in Vite client variables, localStorage, source maps, or responses.
- Do not deploy to a paid Cloud Run service or enable billing without explicit approval. First make a working shareable AI Studio app preview and test it.
- Do not claim free public standalone hosting unless the actual hosting and ongoing AI inference costs are verified.
- Preserve existing working functionality and the original brand. Credit only **LittleRedBigSmile** as creator; do not add unrelated model authors as project creators.

## Acceptance tests before calling it finished
- A new visitor can use the AI helper without entering an API key.
- Ingredient input returns multiple practical dish options, not a meal schedule.
- Recipe scaling recalculates all measurable ingredients correctly.
- Chat answers general non-food questions.
- Web-search answers include source links when live search is used.
- Photo analysis works on a real uploaded phone photo.
- Image generation either works end-to-end or clearly reports a genuine availability limitation; no dead button.
- Messages in at least five distinct languages are answered in the same language, including after switching languages mid-chat.
- Voice controls work where the browser supports them and fail gracefully where it does not.
- All primary navigation, saved recipes, downloads, camera/photo controls and responsive layouts are tested on a phone-sized viewport.
- No build errors, browser console errors, missing backend routes, exposed secrets, or false success states.

## Owner's existing repository
https://github.com/GiggleLootCoin/Little-Reds-Big-Cookbook-And-AI-Helper

Start by importing this repository in Google AI Studio Build mode. Inspect the whole project before editing. Make incremental changes, test them, and keep the original repository connected for two-way GitHub sync.
