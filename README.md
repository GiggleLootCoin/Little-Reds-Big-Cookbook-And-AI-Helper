# Little Red’s Big Cookbook

By **LittleRedBigSmile**.

This is an offline-first cookbook website. The interface, recipe collection, ingredient matching, serving controls, saved recipes, downloads, and basic kitchen helper run in the browser. The helper does not call a cloud AI provider, use API keys, or send chat messages to a backend.

## Run locally

- Install Node.js 20 or newer.
- `npm install`
- `npm test`
- `npm run build`
- `npm run dev`

## What works without an AI service

- Ingredient-led recipe discovery and recipe scaling.
- Saved recipes, cookbook downloads and local chat history.
- Metric-first kitchen conversions and practical cooking guidance.
- Browser speech input/output where supported by the device.
- Local image preview and a personal image gallery.

## Honest limitations

This build is not a full generative AI model. General open-ended AI chat, live web search, automatic photo understanding and AI image generation are not available without a model or external service. The app does not fake these features, transmit photos, or request API credentials. Voice availability and voice choices depend on the browser and the voices installed on the device.

The static site can be hosted on any static web host and opened on Android, iOS, tablets and computers. Browser storage is local to each device and is not automatically synchronised.
