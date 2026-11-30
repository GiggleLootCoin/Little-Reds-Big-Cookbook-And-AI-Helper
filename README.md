# Little Red’s Big Cookbook

By **LittleRedBigSmile**. Original cookbook interface and recipe collection migrated into this independent project.

Included: ingredient-led recipe matching, serving scaling, recipe downloads, saved recipes and chat history stored locally, camera photo analysis, browser speech input/output, and automated GitHub Pages build.

AI connection: first AI request asks for a Gemini API key. Create a free key at https://aistudio.google.com/apikey. It is stored only in this browser's local storage and sent directly to Google. Google documents free-tier models, subject to quotas. Do not enable billing if you want this to remain free.

Limitations: GitHub Pages is static hosting. AI uses a user-owned Gemini key. Google Search grounding depends on model support and quota. Image generation is intentionally disabled because the Gemini image model is not in the free tier. No paid API is called. This is an initial migration, not yet a verified production release.

Run: npm install; npm run dev; npm run build.

Publish: in repository Settings → Pages, select GitHub Actions. Pushes to main build and publish the Vite app.