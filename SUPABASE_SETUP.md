# Little Red's Big Cookbook — separate Supabase AI backend

Created for **LittleRedBigSmile**. This is a separate development environment; it does not modify the existing live cookbook or Little Red's Big Studio.

## Current architecture

- Frontend source: this repository, branch `supabase-github-pages`.
- AI backend: a separate Supabase project named `little-red-cookbook-ai`, region `eu-west-2`.
- Edge Function: `cookbook-ai`.
- AI provider: Gemini API, accessed only from the server-side Edge Function.
- The Gemini API key must never be placed in this repository or frontend code.

## Connect the Gemini key

1. Open Google AI Studio: https://aistudio.google.com/apikey
2. Create an API key for a project with the Gemini API enabled. Do not enable billing if you intend to remain on the free tier.
3. Open the Supabase secret settings for this separate project:
   https://supabase.com/dashboard/project/pikjqncyiunmheyfgmll/functions/secrets
4. Add a secret named `GEMINI_API_KEY` and paste the key into the value field. Save it there. Do not paste the key into chat, GitHub, or any source file.
5. Optional: add `GEMINI_MODEL` with value `gemini-3.5-flash-lite` if you need to change the default model later.

The function reads the key from its server environment. It is not exposed to the browser.

## Important limitations

- Gemini free access has changing quotas and model availability. It is not unlimited. Google may use data submitted through its free tier to improve its products; do not send private or sensitive information through it.
- The AI chat and photo-understanding routes are implemented. Image generation is intentionally reported as unavailable until a real provider is connected; the app must not pretend to generate an image.
- The frontend's voice features depend on the browser and device. A female voice, hands-free conversation and selectable voices need separate real-device testing; this backend does not itself supply live speech.
- The function currently permits calls only from the GitHub Pages origin configured in its code. It is not a general-purpose public API.
- GitHub Pages is suitable for a personal project showcase, but GitHub says it must not be used as free hosting for an online business or commercial SaaS. Do not use it as the final public host if this cookbook becomes a paid service or commercial product. See https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits.

## Validation

The branch has a dedicated GitHub Actions workflow that runs:

- `npm install`
- `npm run build`
- `npm test`

The existing `main` branch and live cookbook are deliberately left untouched until the build, feature checks and hosting choice have been validated.
