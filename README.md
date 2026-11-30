# Little Red’s Big Cookbook

By **LittleRedBigSmile**.

A responsive, installable cookbook and AI companion. The recipe collection, ingredient matching, serving scaling, saved recipes, downloads and kitchen calculations run in the browser.

## AI features

The companion connects directly from the browser to the community-run AI Horde service:
- General-purpose text chat using currently online community models.
- Photo questions using an online vision-capable model when one is available.
- Image creation through volunteer image-generation workers.
- No personal API key, paid subscription or account setup is required for anonymous use.

The anonymous service identifier is built into the client. It is not a private credential. Anonymous requests have the lowest queue priority, share a public concurrency limit and may be restricted during high load. Workers and supported models can come and go, so responses may be slow or unavailable. This is a best-effort free route, not guaranteed dedicated compute.

Photos and prompts submitted to AI features are sent to AI Horde and processed by volunteer workers. Do not submit private, confidential or sensitive images. AI can make mistakes; never rely on it alone for allergy, food-safety, medical, legal or other critical decisions.

## Other features

- Ingredient-led recipe discovery, recipe scaling and kitchen conversions.
- Saved recipes, chat history and image gallery stored locally in the browser.
- Browser speech input/output where supported by the device.
- External browser search when the user enables the web-search option. Search results are not automatically imported into the chat.
- Responsive web app for Android, iOS, tablets and desktop browsers.

## Run locally

- Install Node.js 20 or newer.
- `npm install`
- `npm test`
- `npm run build`
- `npm run dev`

Browser speech availability and voice choices depend on the device and browser. Local saved content does not automatically synchronise between devices.
