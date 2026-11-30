# Little Red’s Big Cookbook — Appwrite migration

By **LittleRedBigSmile**.

This branch prepares the GitHub cookbook for Appwrite Sites and one Appwrite Function. It does not change the existing AppDeploy site.

## 1. Create the Appwrite project and Site

1. Sign in at https://cloud.appwrite.io/ and create a project.
2. Open **Sites → Create site → Connect Git repository** and connect GitHub.
3. Select repository `GiggleLootCoin/Little-Reds-Big-Cookbook-And-AI-Helper`, branch `appwrite-migration`, and root directory `/`.
4. Select **Vite**. Set install command `npm install`, build command `npm run build`, and output directory `dist`.
5. Create the Site. Copy its generated hostname, for example `https://your-site.appwrite.network`.

## 2. Create the AI Function

1. Open **Functions → Create function**.
2. Set function ID to `cookbook-ai`, runtime to **Node.js 22**, and execute access to **Any**. This is needed because the public function domain is called directly by the website; the Gemini key remains private in the function environment.
3. Connect the same GitHub repository, branch `appwrite-migration`, and set root directory to `appwrite/functions/cookbook-ai`.
4. Set entrypoint to `src/main.js`, build command to `npm install`, and timeout to 60 seconds.
5. Add these environment variables:
   - `GEMINI_API_KEY` — mark this as a **Secret**. Obtain a key at https://aistudio.google.com/apikey. Do not enable billing if you want to stay within Google's free allowance.
   - `ALLOWED_ORIGIN` — the exact Site origin copied in step 1, including `https://` and with no trailing slash.
   - `GEMINI_MODEL` — optional; defaults to `gemini-2.5-flash-lite`.
6. Deploy the Function. Open its **Domains** tab and copy its generated HTTPS `.appwrite.run` domain.

## 3. Connect the Site to the Function

1. Open the Site's settings and add build environment variable `VITE_APPWRITE_FUNCTION_URL`.
2. Set its value to the generated Function domain from step 2 (for example `https://<function-id>.<region>.appwrite.run`).
3. Redeploy the Site so the build receives the new variable.

## 4. Test before switching users over

- Open the Site on Android and confirm the cookbook loads.
- Test ingredient matching and serving scaling.
- Send a general question in AI Companion.
- Enable web search and ask for a current fact; confirm source links appear.
- Upload a photo and test photo analysis.
- Test microphone permission, speech recognition and read-aloud.
- If a request fails, inspect the Function's Executions and Logs tabs.

Keep the existing AppDeploy site untouched until all tests pass.

## Free-tier limitations

Appwrite quotas and free-plan rules can change. Free Functions are limited to two per project, so this setup uses one. Appwrite may pause free projects after inactivity. Gemini free-tier quotas are separate and limited. Image generation is not enabled in this migration; the app reports that honestly rather than pretending an image was created.

## Build check

GitHub Actions runs `npm install`, `npm run build`, and `npm test` on commits to this migration branch.
