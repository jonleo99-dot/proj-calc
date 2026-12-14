# Panfilo Tools — MVP

A static, mobile-friendly jobsite calculator prototype.

## Files
- `index.html` — page structure
- `style.css` — responsive instrument-panel styling
- `script.js` — calculator logic and interactions

## Included calculators
- Area & perimeter
- Feet and inches converter
- Concrete volume
- Gravel and stone volume
- Slope and grade
- Brick and block count
- Paver and patio material estimate
- Raised garden bed soil
- Roofing and shingles
- Mulch and topsoil volume
- Lawn fertilizer quantity and bag cost
- Lawn lime quantity and bag cost

## Field guides and public URLs

Each calculator has a dedicated directory with a static `index.html`. The `/guides/` directory contains the searchable field-reference articles and their index. Guide pages use `guides.css` and need no JavaScript. When adding a calculator or guide, update the route and guide mappings in `script.js`, the relevant static navigation links, and `sitemap.xml`.

## Run locally
Serve the repository root with a static HTTP server (for example, `python3 -m http.server 8000`) and open `http://localhost:8000/`. No build step or backend is required. Root-relative links and direct calculator and guide paths work through the server.

## Math regression tests

Run `node tests/math-audit.cjs` with Node.js to verify the calculators, all twelve guide examples, all published reference-table rows, and validation/rounding boundaries. No dependencies or build step are needed.

## Publish with Cloudflare Workers
The production site is `https://panfilo.tools/`, deployed from the repository's `main` branch via Cloudflare Workers static assets. No Worker script or build step is required.

## MVP limitations
- Calculations use feet and inches.
- Material estimates are planning estimates, not guarantees of delivered quantity.
- Masonry estimate assumes a 3/8-inch joint and does not deduct openings.
- No accounts, cloud storage, payment processing, or analytics are included.
- Google Fonts require an internet connection; system fallbacks remain available.
