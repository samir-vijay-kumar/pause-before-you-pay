<!-- Author: Samir Vijay Kumar · © 2026 Samir Vijay Kumar. All rights reserved. -->
# Pause Before You Pay

A spoken, story-led check before the UPI PIN, in the payer's own language. It appears only for risky or unfamiliar payments and tells the payer, in a fixed order, what they are doing, how much, to whom, and that it can't be taken back, while a short animation shows the money leaving.

**Unofficial concept.** Not affiliated with, or endorsed by, Google. No Google logos or brand assets are used; the interface follows Material 3, Google's open design system.

Concept, design and prototype by **Samir Vijay Kumar**.

## What's here

| Path | What it is |
|---|---|
| `showcase/` | The showcase page: `index.html`, `styles.css`, `main.js`, `content.json` (all page copy), `404.html`, `media/` |
| `app/` | The working prototype, one self-contained HTML file |
| `.github/workflows/deploy.yml` | GitHub Pages deploy: the page at the site root, the prototype at `/app/` |

Plain HTML, CSS and JavaScript. No build step, no dependencies, no API keys.

## Preview locally

Run this from the repo folder, then open http://localhost:8765

```sh
rm -rf _site && mkdir -p _site/app && cp -R showcase/. _site/ && cp -R app/. _site/app/ && python3 -m http.server 8765 --directory _site
```

The page loads `content.json` with `fetch`, so it needs a local server; opening `index.html` straight from the folder won't work.

## Prototype modes

- `app/` on desktop: the prototype with all controls.
- `app/` on a phone (600px or narrower): full screen, with Back to page and Options.
- `app/?tour=N`: starts at tour step N (1 to 5).
- `app/?embed=1`: phone only, driven by the showcase page through `postMessage` (same origin only).

## Rights

© 2026 Samir Vijay Kumar. All rights reserved. No licence is granted to copy, modify or redistribute this work.
