# WalkQuote

A phone-installable tool for turning a job-site walkthrough into an itemized, fair-priced quote —
for digital signage installs and security system installs.

Walk the site, answer a few tap-through questions per zone (display, camera, NVR, access
control, alarm sensor), and it builds the itemized quote as you go. Generate a PDF and share it
before you've even left the parking lot.

## Install on your phone

1. Open **https://merencalle.github.io/walkquote/** in Chrome on Android.
2. Tap the menu (⋮) → **Add to Home Screen**.
3. Open it from your home screen — it runs full-screen like a native app, and works offline once
   loaded once.

All data (quotes, photos, your pricing catalog) stays on your device — nothing is sent to a
server.

## Development

```bash
npm install
npm run dev      # local dev server
npm run build    # production build to dist/
```

Pushing to `main` auto-deploys to GitHub Pages via `.github/workflows/deploy.yml`.

## Tuning prices

Open the app → **Settings** to edit your labor rate, tax rate, and every hardware line item's
price. Changes apply to new zones and to any zone you re-answer.
