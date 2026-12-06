# Little Red’s Big Cookbook And AI Helper — Free Pilot Build Brief

Creator and sole credit: **LittleRedBigSmile**  
Product: **Little Red’s Big Cookbook And AI Helper**  
Published app: https://gigglelootcoin.github.io/Little-Reds-Big-Cookbook-And-AI-Helper/

## Current release decision

This is a **free, public, phone-first cookbook pilot**. Browsing, the AI helper and main feature pages are designed for guest access; creating an account is optional.

- Keep the complete current product experience available. Free does not mean a cut-down edition.
- Do not add a paywall, checkout, subscriptions, purchase entitlements, advertising, or paid-only features.
- Do not make the app look unfinished or lower its design quality because it is free.
- Do not introduce paid hosting, usage-credit platforms, Cloudflare, Netlify, Render, Replit, Lovable, Base44, AppDeploy or a separate RedAI/GGUF project.
- Keep hosting and maintenance free where practical, and be honest about third-party services that may impose their own limits.

## Source and hosting

- This GitHub repository is the source of truth.
- Publish the phone-first Progressive Web App through GitHub Pages and GitHub Actions.
- Do not claim GitHub Pages provides private backend functionality.

## Product experience

1. Ingredient-first discovery: visitors enter what they have and see dishes they can make. This is not a rigid day-by-day meal plan.
2. Personal ingredient preferences: allow people to show recipes containing ingredients they like and hide recipes containing ingredients they want to avoid; save and clear those choices locally. Clearly state that preference filters do not replace allergy checks.
3. A varied, international recipe collection with matching food photography, metric quantities, adjustable servings, prep/cook times, chef notes and clear numbered methods.
4. Red’s AI Helper, a general-purpose assistant for cooking, calculations, everyday questions, learning, creativity and problem-solving.
5. Language selection that informs AI replies and available spoken output.
6. Cloud neural Gemini text-to-speech with selectable feminine and masculine voice styles, language selection, spoken replies and hands-free turn-taking. No Piper voice packs are downloaded. Browser speech recognition and playback still depend on the visitor’s browser, microphone permission and device.
7. Live web research is implemented through free, keyless DuckDuckGo, Wiby and Search My Site providers. It returns real source links when providers respond; provider blocking and rate limits can temporarily prevent results. Do not claim Google Search grounding is used.
8. Photo understanding and AI image creation through available community services; report failures and provider limits honestly.
9. Local favourites, personal Recipe Box, saved chat history, gallery and backups. Clearly explain that local data does not automatically sync across devices.
10. Responsive Android-first layout, accessibility, and installable PWA behaviour on supported browsers.
11. Cover subtitle: “30 Days of Ingredients, Dishes, Easy Directions and a Healthier, Happier You — All on a Budget.” Dedication: “Created with love by LittleRedBigSmile.” The introduction must still make clear this is not a day-by-day meal plan.
12. Creator, support, feedback, About and privacy information using the exact creator name LittleRedBigSmile.

## AI architecture and current availability

- Use the existing Supabase `cookbook-ai` Edge Function as the hosted AI gateway.
- Keep private API credentials only in Supabase Edge Function secrets; never embed them in browser code or repository files.
- `GEMINI_API_KEY` is present in the active Supabase function environment. The retired `gemini-2.5-flash` model has been replaced with `gemini-3.5-flash-lite`. A guest text-chat smoke test returned a real answer, and a guest photo-analysis smoke test returned a usable image description.
- The Edge Function now preserves the app's full assistant system prompt instead of dropping it. It is guest-accessible (`verify_jwt=false`) so sign-in remains optional.
- The browser tries hosted AI providers sequentially rather than firing Gemini, Vexa and Kilo simultaneously. This avoids duplicate requests and unnecessary sharing of the same conversation with several providers.
- Gemini Google Search grounding is not used because it is not available on the free API tier. The `/api/search` route instead queries free, keyless DuckDuckGo, Wiby and Search My Site endpoints and returns their source URLs when available. This is a genuine live-search feature, but upstream sites may block requests or impose their own limits. It never silently substitutes invented search results.
- The app marks current-information replies as not live-verified when all live-search providers fail. It must never invent sources or imply it has searched.
- Photo analysis uses the Supabase Gemini route, then free Kilo vision and Vexa fallbacks in the browser. The Gemini photo-analysis route and Kilo vision provider both returned real image-aware answers in smoke tests. The actual Android camera/gallery permission and upload flow still needs a physical-device test.
- Image generation is currently unavailable. The Vexa health endpoint reports degraded status and its image upstream returns HTTP 401; both the Vexa Flux and HD image smoke tests failed. The old keyless Pollinations endpoints were retired, and the current Pollinations API uses a spending key, so this free-only build deliberately does not use the creator’s Pollinations balance. The app now reports the failure instead of showing a broken image. AI Horde is a possible no-cost fallback, but anonymous prompts and generated images are shared with LAION and the community queue can be slow; it is not enabled until the creator approves that privacy trade-off.
- Community inference, vision and image-generation services may be rate-limited, queued, changed or unavailable. Never promise unlimited service.
- An offline kitchen helper is only a limited fallback, not full general AI.
- No local GGUF model or model-upload workflow is part of this cookbook.

## Pilot boundaries and known limitations

- Public cookbook browsing, guest AI chat and the main cookbook pages do not require an account. Sign-in is optional; local personal data remains on the current device. No payment or subscription is required.
- Recipe Box, favourites, chat history, saved memory and gallery are stored locally in each browser. They do not sync between devices.
- The app depends on third-party providers for online AI and photo analysis. Gemini text chat, Gemini photo analysis, Vexa text replies and Kilo vision have passed smoke tests. Image generation is currently unavailable because Vexa image endpoints fail; Pollinations is disabled to avoid spending. Live in-app web search is implemented using keyless DuckDuckGo, Wiby and Search My Site providers; provider availability and rate limits remain external dependencies. Do not enable paid Google Search grounding without explicit approval. AI Horde may be considered only as an opt-in fallback because anonymous generations and prompts are shared with LAION.
- The Gemini key remains in Supabase Edge Function secrets. Never ask the creator to paste a private key into chat or commit it to GitHub.
- The public AI endpoint is intentionally accessible without sign-in. It has a best-effort in-memory limit of 20 POST requests per IP per warm function instance per minute. This is not a globally shared or abuse-proof limit; provider quotas still apply.
- Browser speech recognition, available installed speech voices and hands-free turn-taking depend on the browser and Android device. The physical Samsung A12 handset experience must be confirmed by an actual device test; automated checks cannot prove speaker playback or microphone behaviour.
- The app should explain its limits clearly and keep working with available fallbacks wherever possible.

## Cookbook sections restored\n\nThe current source includes the ingredient-led recipe finder, 16 knowledge sections, a dedicated Grow Your Own page with 16 practical guides, Ingredient Encyclopedia, Seasonal Kitchen, Little Red’s Kitchen Almanac & Wisdom, a dedicated Budget Kitchen, Heart of Red, Community & Music, Tips & How To’s, and an original Laughs area with quick jokes (Daily Crumb), roasts, sketches and longer monologues. These are part of the app source and navigation.\n\n## Food idea library

The published source includes 225 distinct inspiration ideas: 57 meals and savoury dishes, 71 bakes and sweet treats, 32 chilled/frozen treats, and 65 no-bake ideas. These are not all fully written recipes; the complete illustrated recipes remain a smaller curated set. No-bake can include chilled preparation and, for some savoury ideas, a hob or kettle, but does not require an oven.

## Release validation

Every update should pass:

- `npm test`
- `npx tsc --noEmit`
- `npm run build`
- GitHub Actions static tests, TypeScript check, asset verification and build on every push; live provider checks are manual so automated commits do not burn free API quotas
- GitHub Pages deployment

Do not claim physical-device testing unless it has actually happened. Do not call the pilot fully verified if a required live provider check fails; state the affected feature and use a tested fallback where available.
