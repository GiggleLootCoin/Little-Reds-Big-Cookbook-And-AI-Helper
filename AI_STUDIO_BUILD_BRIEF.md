# Little Red’s Big Cookbook With Built In AI Helper — GitHub Finish Brief

Project owner and creator: **LittleRedBigSmile**  
Product title: **Little Red’s Big Cookbook With Built In AI Helper**

## Source and hosting
- This GitHub repository is the sole source of truth.
- Publish the responsive PWA through GitHub Pages and GitHub Actions.
- Do not use AppDeploy, paid hosting, usage-credit platforms, Cloudflare, Netlify, Render, Replit, Lovable or Base44.
- Keep the site static and phone-first. Do not pretend GitHub Pages supplies a private backend.
- Do not add RedAI GGUF, Buddy, Pocket Companion or other separate projects to this Cookbook.

## Required experience
1. Ingredient-first discovery: visitors enter ingredients and see practical dishes they can make. Never turn this into a rigid day-by-day meal plan.
2. Detailed recipes: metric quantities, adjustable servings, prep/cook times, clear numbered methods, substitutions and budget alternatives.
3. General AI companion: cooking help, calculations, directions, everyday questions and transparent live web research with source URLs.
4. Multilingual interaction: automatic language detection and a broad language selector. AI replies and speech locale follow the selected/detected language. Continue expanding interface translations beyond English and Spanish.
5. Voice: speech input, hands-free mode where supported, spoken replies and a selector for voices actually available on the device. Never claim a voice is available if the browser does not expose it.
6. Photo understanding and image generation: use genuinely available community services; clearly report queue/provider failures instead of showing fake success.
7. Local persistence: saved recipes, chat history and gallery remain available on the same browser/device; explain that they do not automatically sync.
8. Accessibility and responsive layout: usable on Android phones, tablets and desktop browsers, including installable PWA behaviour where supported.

## AI architecture
- Use free/community inference endpoints directly from the browser only where their public terms and CORS support permit.
- Never embed private credentials or ask visitors to paste secret keys into public client code.
- Keep an offline cooking helper as a fallback, but never describe canned offline responses as full general AI.
- Live web research must retrieve actual results and include exact source URLs. If search or extraction fails, say so and do not invent current facts.
- Community inference and search services can be rate-limited, queued or unavailable. Explain this honestly; do not promise unlimited availability.
- Do not add any AppDeploy SDK, server endpoint, model downloader, or local GGUF runtime.

## Acceptance checks
- `npm test`, `npx tsc --noEmit` and `npm run build` pass in GitHub Actions.
- No references to RedAI/GGUF remain in the Cookbook UI or runtime.
- Main ingredient discovery, recipe details, serving scaling, saved recipes, downloads, photo upload, gallery, language selection, voice controls and live search are exercised.
- Chat works without an AppDeploy allowance or AppDeploy account.
- Live search returns clickable source URLs when it succeeds and an honest failure message when it does not.
- Verify mobile layout at phone width and avoid claims of device testing that has not been performed.

## Creator credit
Use **LittleRedBigSmile** as the sole creator/developer credit.
