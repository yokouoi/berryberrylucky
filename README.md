# Berry Berry Lucky ♡

A mobile-first, coquette / berry-inspired giveaway drawing tool. Built with plain HTML, CSS and JavaScript; no build step or server required.

## Features
- Add, edit and remove multiple prizes; set a winner count per prize.
- Draw all prizes in one action.
- Each participant can win only once across the entire draw.
- Paste a participant list (one name per line), remove duplicate names, and validate the list.
- Lace-envelope opening animation and celebratory confetti.
- Save up to 30 draw records in the browser's localStorage.
- Export the current result as CSV.
- Redraw using the current participant list and prize settings.

## Run locally
Open `index.html` in a modern browser.

## Publish with GitHub Pages
1. Create a GitHub repository, for example `berry-berry-lucky`.
2. Upload `index.html`, `style.css`, `script.js`, and this README to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. Wait for deployment; GitHub will show the published URL in the Pages section.

## Notes
- Draw history is stored in the current browser and device only. It does not sync between devices or browsers.
- The page uses Google Fonts when online; system fallback fonts are provided.
- This is a client-side random draw tool. For public contests requiring independently auditable randomness, use a documented and verifiable drawing process.
