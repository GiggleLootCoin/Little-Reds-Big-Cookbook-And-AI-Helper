# Little Red’s Big Cookbook — Appwrite migration

By **LittleRedBigSmile**.

This branch is the Appwrite-hosting migration of the existing React/Vite cookbook. The current AppDeploy site is not changed by this branch.

## What this branch contains

- The existing cookbook UI and recipe collection from the GitHub source branch.
- Ingredient-led recipe discovery, serving scaling, saved recipes and browser-local gallery.
- Browser speech input/output and hands-free controls where the device browser supports them.
- A single Appwrite Function for AI chat, Google Search grounding (when enabled), and photo analysis.
- Gemini credentials are held only as a private Appwrite Function secret; they are never shipped to the browser.
- Image generation is explicitly unavailable on this free AI configuration. The app must not claim it generated an image when it did not.

## 1. Create the Appwrite Site

1. Sign in to https://cloud.appwrite.io/ and create a project.
2. Open **Sites → Create site → Connect Git repository** and connect GitHub.
3. Select repository `GiggleLootCoin/Little-Reds-Big-Cookbook-And-AI-Helper` and branch `appwrite-migration`.
4. Set root directory to `/`, framework to **Vite**, install command `npm install`, build command `npm run build`, output directory `dist`.
5. Add these build environment variables:
   - `VITE_APPWRITE_ENDPOINT` = your project API endpoint, e.g. `https://<REGION>.cloud.appwrite.io/v1`
   - `VITE_APPWRITE_PROJECT_ID` = your Appwrite project ID
   - `VITE_APPWRITE_FUNCTION_ID` = `cookbook-ai`
6. Create the Site and wait for its first successful deployment. Copy its generated `*.appwrite.network` hostname.

## 2. Create the AI Function

1. In the same Appwrite project, open **Functions → Create function**.
2. Set function ID to `cookbook-ai`, runtime to **Node.js 22**, and execute permission to **Any** (the function itself does not expose the Gemini key).
3. Connect the same GitHub repository and select branch `appwrite-migration`.
4. Set the function root directory to `appwrite/functions/cookbook-ai`, entrypoint to `src/main.js`, and build command to `npm install`.
5. Add `GEMINI_API_KEY` as a **Secret** environment variable. Obtain a key at https://aistudio.google.com/apikey; do not enable billing if you want to remain on Google's free allowance. Optionally set `GEMINI_MODEL` to `gemini-2.5-flash-lite`.
6. Deploy the function.

## 3. Allow the Site to call Appwrite

In **Project settings → Platforms**, add the exact generated Appwrite Site hostname as a **Web** platform. If the Site uses a custom domain later, add that hostname too. This is required for browser requests to the Appwrite API.

## 4. Verify before switching users over

- Open the Site on Android and confirm the cookbook loads.
- Test ingredient matching and serving scaling.
- Send a general question in AI Companion.
- Enable web search and ask for a current fact; confirm the answer includes source links.
- Upload a photo and test image analysis.
- Test microphone permission, speech recognition and read-aloud.
- Check the function execution logs if any AI request fails.

Do not retire the previous AppDeploy site until these tests pass.

## Free-tier reality

Appwrite hosting and function quotas can change. Free Functions are limited to two per project, so this design uses one. Appwrite may pause free projects after inactivity. Gemini free-tier quotas are separate and are not unlimited. Image generation is not included in this configuration.

## Local build check

`npm install && npm run build`
