# Little Red’s Big Cookbook And AI Helper — Free Pilot Build Brief

Creator and sole credit: **Red / LittleRedBigSmile**  
Product: **Little Red’s Big Cookbook And AI Helper**  
Published app: https://gigglelootcoin.github.io/Little-Reds-Big-Cookbook-And-AI-Helper/

## Current release decision

This is a **free, public, phone-first cookbook pilot**. Browsing, the AI helper and main feature pages are designed for guest access; creating an account is optional.

- Keep the complete current product experience available. Free does not mean a cut-down edition.
- Do not add a paywall, checkout, subscriptions, purchase entitlements, advertising, or paid-only features.
- Do not make the app look unfinished or lower its design quality because it is free.
- Do not introduce paid hosting, usage-credit platforms, Cloudflare, Netlify, Render, Replit, Lovable, Base44, AppDeploy or a separate RedAI/GGUF project.
- Keep hosting and maintenance free where practical, and be honest about third-party services that may impose their own limits.

## Visual identity and creator voice

- The masthead uses `public/images/cookbook-cover-original.png` twice as a single composition: a softened, full-width backdrop fills the banner while the complete original transparent book cover stays crisp, centered and uncropped in front. No white tile or separate logo box. The app icon uses the creator's uploaded `IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png`.
- The permanent fireside background is the original uploaded `1796534781944.gif` at the repository root. Render it as a fixed, full-viewport background behind the app; do not replace it with a YouTube iframe, generated still, or another video.
- The front page and page shells remain mostly transparent so the fireplace is visible. Use solid, high-contrast text and translucent, intentionally designed cards for readability. Never apply blanket opaque backgrounds to every nested element or global wildcard background resets.
- Use the established black, deep burgundy/red and warm-gold visual identity. Keep the header, navigation, recipe pages, seasonal pages, hydration, Laughs, account, AI chat, gallery and footer visually consistent while giving each section its own clear layout.
- The Seasonal control opens International Holidays & Seasonal Meals. The seasonal-motion switch controls snowfall only; it must not hide or stop the fireplace.
- Write in LittleRedBigSmile's natural conversational voice. Do not invent personal habits or equipment. Do not use a forced regional stereotype or mention private background details to readers. The Laughs section is original and must not reference microwaves, crisps or air fryers.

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
6. Neural text-to-speech with language selection, spoken replies and hands-free turn-taking. The default is Piper Cori, an offline English (UK) neural voice whose approximately 63 MB model downloads to the visitor’s device on first use and is then generated locally. Visitors can instead select from 30 optional online Gemini neural voices; online speech uses the hosted AI gateway and may be subject to free provider quotas. The app never silently substitutes a phone/browser voice. Cloud TTS and Piper have dedicated smoke tests; browser speech recognition, microphone permission and physical audio playback still depend on the visitor’s browser and Android device.
7. Live web research is implemented through free, keyless DuckDuckGo, Wiby and Search My Site providers. It returns real source links when providers respond; provider blocking and rate limits can temporarily prevent results. Do not claim Google Search grounding is used.
8. Photo understanding and AI image creation through available community services; report failures and provider limits honestly.
9. Local favourites, personal Recipe Box, saved chat history, gallery and backups. Clearly explain that local data does not automatically sync across devices.
10. Responsive Android-first layout, accessibility, and installable PWA behaviour on supported browsers.
11. Cover subtitle: “30 Days of Ingredients, Dishes, Easy Directions and a Healthier, Happier You — All on a Budget.” Dedication: “Created with love by LittleRedBigSmile.” The introduction must still make clear this is not a day-by-day meal plan.
12. Creator, support, feedback, About and privacy information using the exact creator name LittleRedBigSmile.

## AI architecture and current availability

- Use the existing Supabase `cookbook-ai` Edge Function as the hosted AI gateway.
- Keep private API credentials only in Supabase Edge Function secrets; never embed them in browser code or repository files.
- `GEMINI_API_KEY` is present in the active Supabase function environment. Guest text chat uses `gemini-3.8-flash` with `gemini-3.5-flash-lite` as its transient-failure fallback. Cloud speech uses `gemini-3.8-flash-tts` with `gemini-3.8-flash-lite-tts` as its model fallback. A guest text-chat smoke test returned a real answer, and a guest photo-analysis smoke test returned a usable image description.
- The Edge Function now preserves the app's full assistant system prompt instead of dropping it. It is guest-accessible (`verify_jwt=false`) so sign-in remains optional.
- The browser tries hosted AI providers sequentially rather than firing Gemini, Vexa and Kilo simultaneously. This avoids duplicate requests and unnecessary sharing of the same conversation with several providers.
- Gemini Google Search grounding is not used because it is not available on the free API tier. The `/api/search` route instead queries free, keyless DuckDuckGo, Wiby and Search My Site endpoints and returns their source URLs when available. This is a genuine live-search feature, but upstream sites may block requests or impose their own limits. It never silently substitutes invented search results.
- The app marks current-information replies as not live-verified when all live-search providers fail. It must never invent sources or imply it has searched.
- Photo analysis uses the Supabase Gemini route, then free Kilo vision and Vexa fallbacks in the browser. The Gemini photo-analysis route and Kilo vision provider both returned real image-aware answers in smoke tests. The actual Android camera/gallery permission and upload flow still needs a physical-device test.
- The built-in Vexa image service is attempted first. If it fails, the AI Creative Studio can optionally use AI Horde's anonymous volunteer-worker image service only when the visitor ticks an explicit consent box. AI Horde is free, but anonymous requests have the lowest queue priority; prompts are sent to volunteer workers and usage/prompt records are retained under the service privacy policy. If the visitor does not opt in, the app offers FreeWebImage as a separate external fallback. Do not silently send image prompts to a community service.
- Community inference, vision and image-generation services may be rate-limited, queued, changed or unavailable. Never promise unlimited service.
- An offline kitchen helper is only a limited fallback, not full general AI.
- No local GGUF model or model-upload workflow is part of this cookbook.

## Pilot boundaries and known limitations

- Public cookbook browsing, guest AI chat and the main cookbook pages do not require an account. Sign-in is optional; local personal data remains on the current device. No payment or subscription is required.
- Recipe Box, favourites, chat history, saved memory and gallery are stored locally in each browser. They do not sync between devices.
- The app depends on third-party providers for online AI and photo analysis. Gemini text chat, Gemini photo analysis, Vexa text replies and Kilo vision have passed smoke tests. Image generation first tries Vexa. An explicit opt-in AI Horde fallback is available for anonymous free community generation; otherwise the user gets the external FreeWebImage route. Live in-app web search is implemented using keyless DuckDuckGo, Wiby and Search My Site providers; provider availability and rate limits remain external dependencies. Do not enable paid Google Search grounding without explicit approval. AI Horde may be considered only as an opt-in fallback because anonymous generations and prompts are shared with LAION.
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


<!-- [horde-smoke] -->

<!-- [horde-smoke] verify the deployed community image route -->
