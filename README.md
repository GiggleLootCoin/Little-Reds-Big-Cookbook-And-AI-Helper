# Little Red’s Big Cookbook With Built In AI Helper

By **LittleRedBigSmile**. This project preserves the cookbook interface and recipe collection while adding a server-side deployment path for Render.

## What works in this build

- Ingredient-led recipe discovery, recipe scaling, saved recipes and downloads.
- AI chat and photo understanding through a server-side Gemini connection.
- Optional Google Search grounding with source links.
- Multilingual responses that follow the latest message language.
- Browser speech input/output and hands-free controls where the device browser supports them.
- The Gemini key is read only by the server. Visitors are never asked to paste an API key into the page.
- Image generation is clearly reported as unavailable on this free setup; it does not fake a generated image.

## Free Render deployment

1. Open https://dashboard.render.com/ and choose **New → Blueprint**.
2. Connect this GitHub repository and select the `render-free-hosting` branch.
3. Render reads `render.yaml`; choose the **Free** instance.
4. In the service's Environment settings, add `GEMINI_API_KEY` as a secret. Obtain a free Gemini API key at https://aistudio.google.com/apikey. Do not enable billing. The free AI allowance is quota-limited and can change.
5. Deploy. The app serves the Vite build and the API from one Node service.

Render free web services sleep after 15 minutes of inactivity, can take about a minute to wake, and have an ephemeral filesystem. Saved recipes and gallery images remain browser-local; they are not shared across devices. Render's free tier is suitable for a hobby/preview service, not a guaranteed always-on production service.

## Local development

- `npm install`
- `npm test`
- `npm run build`
- `GEMINI_API_KEY=your_key npm start`

## Honest limitations

A free hosting plan does not include free AI inference. Gemini usage is subject to the provider's free-tier quotas. This project does not provide unlimited AI or image generation. Image generation is disabled until a genuinely free, permitted image service is integrated. Browser voice options depend on the device and browser.

The public site must never expose the Gemini key in client-side code, local storage, HTML, or source maps.
