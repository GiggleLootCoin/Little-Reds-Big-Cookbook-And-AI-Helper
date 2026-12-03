# Little Red’s Big Cookbook And AI Helper — Product and Release Brief

Creator and sole credit: **LittleRedBigSmile**  
Product: **Little Red’s Big Cookbook And AI Helper**  
Published app: https://gigglelootcoin.github.io/Little-Reds-Big-Cookbook-And-AI-Helper/

## Source and hosting
- This GitHub repository is the source of truth.
- Publish the phone-first Progressive Web App through GitHub Pages and GitHub Actions.
- Keep the implementation free to host and maintain where possible. Do not introduce paid hosting, usage-credit platforms, Cloudflare, Netlify, Render, Replit, Lovable, Base44, AppDeploy or a separate RedAI/GGUF project.
- Do not claim GitHub Pages provides private backend functionality.

## Product experience
1. Ingredient-first discovery: visitors enter ingredients and see dishes they can make. This is not a rigid day-by-day meal plan.
2. A varied, international recipe collection with matching food photography, metric quantities, adjustable servings, prep/cook times, chef notes and clear numbered methods.
3. General AI companion for cooking, calculations, everyday questions, learning, creativity and problem-solving.
4. Language selection that informs AI replies and available spoken output.
5. Downloadable Piper voice packs, phone voice fallback, browser speech input and hands-free turn-taking where supported. Be honest about browser/device limitations; do not compare the feature to another AI brand.
6. Live web research with actual retrieved results and clickable source URLs.
7. Photo understanding and AI image creation through available community services; report failures and provider limits honestly.
8. Local favourites, personal Recipe Box, saved chat history, gallery and backups. Clearly explain that local data does not automatically sync across devices.
9. Responsive Android-first layout, accessibility, and installable PWA behaviour on supported browsers.
10. Creator, support, feedback, About and privacy information using the exact creator name LittleRedBigSmile.

## AI architecture and limitations
- Use the existing Supabase `cookbook-ai` Edge Function as the hosted AI gateway.
- Keep private API credentials only in Supabase Edge Function secrets; never embed them in browser code or repository files.
- Gemini is available only when `GEMINI_API_KEY` is configured and visible to the function. Otherwise use tested community fallbacks and identify provider limitations.
- Community inference, search, vision and image-generation services may be rate-limited, queued, changed or unavailable. Never promise unlimited service.
- Live web research must retrieve actual results and include exact source URLs; never invent citations.
- An offline kitchen helper is only a limited fallback, not full general AI.
- No local GGUF model or model-upload workflow is part of this cookbook.

## Current release limitations to resolve before paid launch
- The published app currently has no customer account system, subscription, checkout or purchase entitlement enforcement.
- Recipe Box, favourites, chat history, saved memory and gallery are stored locally per browser/device and do not sync across devices.
- The app currently depends on third-party AI and media providers for online assistant, search, photo analysis and image creation.
- The Gemini secret must be configured and verified if Gemini is intended to be the primary AI provider.
- Paid access, product pricing, refunds, terms of sale and the chosen payment provider require an explicit owner decision and valid merchant account before implementation.

## Validation
- `npm test`
- `npx tsc --noEmit`
- `npm run build`
- GitHub Actions health checks for Supabase, live search and production deployment.
- Do not claim physical-device playback or testing unless actually performed.
