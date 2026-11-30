# A Couple of Squares

A lightweight, responsive chocolate review and discovery site built with vanilla HTML, CSS and JavaScript.

## Run locally

The JSON data is loaded with `fetch`, so serve the site over HTTP rather than opening `index.html` directly:

```powershell
python -m http.server 8000 --directory dist
```

Then visit `http://localhost:8000`.

## Add or edit a review

Each review has its own file in `dist/data/chocolates/`. To add a review:

1. Copy an existing chocolate JSON file and give it a unique, URL-friendly filename.
2. Update its contents, including a unique URL-friendly `id`.
3. Add the filename to `dist/data/chocolates/index.json`.

It will then automatically appear in search, filters, sorting, catalogue cards and its review view. The manifest is necessary because a static website cannot ask the server to enumerate a directory. Optional values can be omitted or set to `null`.

Flavour names must be one of: `Dairy`, `Caramel`, `Nutty`, `Roasted`, `Earthy`, `Floral`, `Fruity`, or `Cocoa`. When measured flavour intensity is available, use a `flavours` object with values from 0 to 5. Without it, the wheel displays the primary and secondary flavours as a qualitative profile.

Ratings and unknown product specifications should remain `null` until assessed. Price per 100g is calculated automatically when both `price` and `weight` are present.

## Deploy

### Netlify

Create a new site from the repository and set the publish directory to `dist`. No build command is required. A `netlify.toml` file is included.

### GitHub Pages

Publish the contents of `dist` from a Pages branch or configure a GitHub Actions workflow to upload `dist` as the Pages artifact. All internal links and assets use relative paths, so the site works below a repository subpath.

## Structure

- `dist/index.html` — homepage and catalogue
- `dist/about.html` — project philosophy
- `dist/css/styles.css` — responsive visual system
- `dist/js/flavours.js` — central flavour category definitions
- `dist/js/wheel.js` — reusable SVG flavour wheel generator
- `dist/js/app.js` — catalogue loading, filtering, sorting and review views
- `dist/js/analytics.js` — consent-controlled Google Analytics setup
- `dist/data/chocolates/index.json` — list of chocolate review files
- `dist/data/chocolates/*.json` — one review per file

## Analytics

Google Analytics 4 is configured with Measurement ID `G-R1TFN37KEJ`. Visitors are asked before Analytics is loaded, and their choice is stored locally in the browser under `acs-analytics-consent`.
