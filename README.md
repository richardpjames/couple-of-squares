# A Couple of Squares

A lightweight, responsive chocolate review and discovery site built with vanilla HTML, CSS and JavaScript.

## Run locally

The JSON data is loaded with `fetch`, so serve the site over HTTP rather than opening `index.html` directly:

```powershell
npm run build
npm run serve
```

Open the local address printed in the terminal, usually `http://localhost:3000`.

## Add or edit a review

Each review has its own file in `docs/data/chocolates/`. To add a review:

1. Copy an existing chocolate JSON file and give it a unique, URL-friendly filename.
2. Update its contents, including a unique URL-friendly `id`.
3. Add the filename to `docs/data/chocolates/index.json`.

It will then automatically appear in search, filters, sorting, catalogue cards and its review view. The manifest is necessary because a static website cannot ask the server to enumerate a directory. Optional values can be omitted or set to `null`.

Flavour names must be one of: `Dairy`, `Caramel`, `Nutty`, `Roasted`, `Earthy`, `Floral`, `Fruity`, or `Cocoa`. When measured flavour intensity is available, use a `flavours` object with values from 0 to 5. Without it, the wheel displays the primary and secondary flavours as a qualitative profile.

Ratings and unknown product specifications should remain `null` until assessed. Price per 100g is calculated automatically when both `price` and `weight` are present.

### Product images

Store chocolate photographs in `docs/images/chocolates/` and set the review's `image` value to the corresponding path relative to `docs/index.html`:

```json
"image": "images/chocolates/lindt-excellence-dark-70.jpg"
```

Images appear in both catalogue cards and popup reviews. If `image` is `null`, omitted or cannot be loaded, the catalogue uses the existing chocolate-bar placeholder instead. Use descriptive, URL-friendly filenames and optimise photographs for the web before committing them.

## Deployment

The website is built and published by GitHub Actions whenever a change is pushed to `main`. The editable source remains in `docs`; the build creates a disposable `_site` directory containing the site plus crawlable review pages, `sitemap.xml` and `robots.txt`.

Configure the repository's Pages settings as follows:

- **Source:** GitHub Actions

Changes are deployed automatically after they are committed and pushed to `main`. Deployment progress appears in the repository's **Actions** tab. The custom domain is configured in `docs/CNAME` and is included in the generated artifact.

## Structure

- `docs/index.html` — homepage and catalogue
- `docs/about.html` — project philosophy
- `docs/css/styles.css` — responsive visual system
- `docs/js/flavours.js` — central flavour category definitions
- `docs/js/wheel.js` — reusable SVG flavour wheel generator
- `docs/js/app.js` — catalogue loading, filtering, sorting and review views
- `docs/js/review-page.js` — flavour wheel enhancement for standalone review pages
- `docs/js/analytics.js` — consent-controlled Google Analytics setup
- `docs/data/chocolates/index.json` — list of chocolate review files
- `docs/data/chocolates/*.json` — one review per file
- `docs/CNAME` — custom domain used by GitHub Pages
- `docs/.nojekyll` — disables Jekyll processing
- `scripts/build.mjs` — generates review pages and search-engine files in `_site`
- `.github/workflows/deploy.yml` — builds and publishes the site to GitHub Pages

## Analytics

Google Analytics 4 is configured with Measurement ID `G-R1TFN37KEJ`. Visitors are asked before Analytics is loaded, and their choice is stored locally in the browser under `acs-analytics-consent`.
