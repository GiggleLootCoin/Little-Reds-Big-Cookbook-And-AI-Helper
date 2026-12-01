# Little Red’s Big Cookbook

By **LittleRedBigSmile**.

A responsive, installable cookbook and practical AI kitchen companion. This repository is the source of truth. GitHub Actions builds the app and publishes the finished static site to independent hosting; visitors do not need GitHub. It does not require AppDeploy, a paid hosting subscription, or a private backend.

## What works in the browser

- Ingredient-led dish discovery: enter ingredients and find matching recipes. No day-by-day meal plan.
- Recipe instructions, metric quantities, serving scaling, kitchen conversions and practical cooking guidance.
- Saved recipes, chat history, generated-image gallery and downloads stored locally on the device.
- Multilingual chat and speech locale selection: automatic language detection plus English, Spanish, French, German, Italian, Portuguese, Dutch, Polish, Arabic, Hindi, Mandarin Chinese and Japanese. The app interface is currently most fully localised in English and Spanish; AI replies follow the selected or detected language.
- Speech input and spoken replies where the browser/device supports them; available voices are supplied by the device and browser.
- Optional live web research using public search endpoints. Search services and page extraction can be blocked or rate-limited; the assistant must say when live results were not retrieved.
- Photo analysis and image generation through community/free services where workers are available.
- Responsive PWA layout for Android, iOS, tablets and desktop browsers; core cookbook features work offline after the app has been cached.

## AI service and availability

Online text and image generation use the community-run AI Horde service with its public anonymous identifier. This does not consume AppDeploy credits and does not require the owner or visitor to paste an API key. Anonymous requests have the lowest queue priority and depend on volunteer workers. Response times, model availability and image generation are not guaranteed. A local offline cooking helper remains available when online AI is unavailable.

Live web search uses public endpoints from the browser. Those endpoints may change, block requests or impose their own limits. The app must never invent sources or claim that it searched successfully when it did not.

Photos and prompts sent to community AI services leave the device and may be processed by volunteer workers. Do not submit private, confidential or sensitive images. AI can make mistakes; verify food safety, allergies and other important decisions independently.

## Hosting

GitHub is used for source control and the automatic build only. The `Build and publish cookbook off GitHub` workflow uploads the production site to independent static hosting at Ship.page, so the public cookbook is not a GitHub Pages site. Anonymous Ship.page deployments are temporary unless claimed; the current free claim terms shown at deployment limit the initial claimed period, so long-term free hosting is not guaranteed. The AI runs browser-to-provider; no private server-side AI runtime or secret API keys are embedded in the repository.

The latest public preview address is recorded in [`DEPLOYMENT.md`](./DEPLOYMENT.md) after each successful publish. The preview is independent of GitHub, while this repository remains its editable source.

## Run locally

- Node.js 20 or newer
- `npm install`
- `npm test`
- `npx tsc --noEmit`
- `npm run build`
- `npm run dev`

Voice choices and speech recognition depend on the installed Android/browser speech services. Saved recipes and history are local to each browser and do not automatically synchronise between devices.
