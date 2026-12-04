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
6. Expanded downloadable Piper voice packs across supported languages, dynamic discovery and selection of compatible Piper neural voice models, browser speech input and hands-free turn-taking where supported. Be honest about browser/device limitations; do not compare the feature to another AI brand.
7. Live web research with actual retrieved results and clickable source URLs.
8. Photo understanding and AI image creation through available community services; report failures and provider limits honestly.
9. Local favourites, personal Recipe Box, saved chat history, gallery and backups. Clearly explain that local data does not automatically sync across devices.
10. Responsive Android-first layout, accessibility, and installable PWA behaviour on supported browsers.
11. Creator, support, feedback, About and privacy information using the exact creator name LittleRedBigSmile.

## AI architecture and current availability

- Use the existing Supabase `cookbook-ai` Edge Function as the hosted AI gateway.
- Keep private API credentials only in Supabase Edge Function secrets; never embed them in browser code or repository files.
- Gemini is available only when `GEMINI_API_KEY` is configured and visible to the function. The secret is currently **not configured**.
- The app therefore uses the available free/community AI providers. The latest automated smoke test received a real reply from Vexa.
- The latest build verified that protected photo-analysis routes reject unauthenticated requests. The latest direct free multimodal-provider smoke test did not receive a usable answer, so live photo-analysis availability is not currently confirmed; do not claim this feature is fully verified until a signed-in end-to-end test passes.
- Live web search returned real results in the automated smoke test.
- Image generation succeeded through the Pollinations fallback after another provider was unavailable.
- Community inference, search, vision and image-generation services may be rate-limited, queued, changed or unavailable. Never promise unlimited service.
- Live web research must retrieve actual results and include exact source URLs; never invent citations.
- An offline kitchen helper is only a limited fallback, not full general AI.
- No local GGUF model or model-upload workflow is part of this cookbook.

## Pilot boundaries and known limitations

- Public cookbook browsing, guest AI chat and the main cookbook pages do not require an account. Sign-in is optional; local personal data remains on the current device. No payment or subscription is required.
- Recipe Box, favourites, chat history, saved memory and gallery are stored locally in each browser. They do not sync between devices.
- The app depends on third-party providers for online AI, search, photo analysis and image creation. Their free availability can change without notice. The latest live photo-analysis fallback smoke test did not pass; this remains a known verification gap.
- Gemini can be enabled later by adding the private key in Supabase Edge Function secrets; never ask the creator to paste a private key into chat or commit it to GitHub.
- Browser speech recognition, available installed speech voices and hands-free turn-taking depend on the browser and Android device. The physical Galaxy A12 experience must be confirmed by an actual device test; automated checks cannot prove speaker playback or microphone behaviour.
- The app should explain its limits clearly and keep working with available fallbacks wherever possible.

## Cookbook sections restored\n\nThe current source includes the ingredient-led recipe finder, 15 knowledge sections, a dedicated Grow Your Own page with 12 practical guides, Ingredient Encyclopedia, Seasonal Kitchen, Little Red’s Kitchen Almanac & Wisdom, a dedicated Budget Kitchen, Heart of Red, Community & Music, Tips & How To’s, and an original Laughs area with quick jokes (Daily Crumb), roasts, sketches and longer monologues. These are part of the app source and navigation.\n\n## Food idea library

The published source includes 222 distinct inspiration ideas: 57 meals and savoury dishes, 71 bakes and sweet treats, 32 chilled/frozen treats, and 65 no-bake ideas. These are not all fully written recipes; the complete illustrated recipes remain a smaller curated set. No-bake can include chilled preparation and, for some savoury ideas, a hob or kettle, but does not require an oven.

## Release validation

Every update should pass:

- `npm test`
- `npx tsc --noEmit`
- `npm run build`
- GitHub Actions live search, photo-analysis, free AI and image-generation checks
- GitHub Pages deployment

Do not claim physical-device testing unless it has actually happened. Do not call the pilot fully verified if a required live provider check fails; state the affected feature and use a tested fallback where available.
