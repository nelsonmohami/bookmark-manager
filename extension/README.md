# Bookmark Manager extension

Chromium side panel that saves the current tab (title, URL, tags) to Bookmark Manager.

## Develop

1. Start the web app from the repo root (`npm run dev`) and log in at `http://localhost:3000`.
2. Here: `cp .env.example .env`, `npm install`, then `npm run dev`.
   WXT opens a fresh Chrome profile with the extension loaded; log in to the app in that profile too.
   To use your normal Chrome instead, run `npm run build` and load `.output/chrome-mv3` with "Load unpacked" at `chrome://extensions`.
3. Copy the extension ID from `chrome://extensions` into the app's `.env` as
   `EXTENSION_ORIGINS="chrome-extension://<id>"` and restart the app.

Open the panel with the toolbar icon or `Alt+Shift+B`. After updating the extension, confirm the shortcut is assigned at `chrome://extensions/shortcuts` — Chrome drops a suggested key when another extension already uses it.

## Release

Set `WXT_API_URL` to the production URL, then `npm run zip` to produce the Chrome Web Store upload.
