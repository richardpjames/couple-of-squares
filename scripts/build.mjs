import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const source = path.join(root, 'docs');
const output = path.join(root, '_site');
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));
const escapeJson = value => JSON.stringify(value).replace(/</g, '\\u003c');
const money = value => value == null ? 'Not recorded' : new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(value);
const valueOr = (value, fallback = 'Not recorded') => value == null || value === '' ? fallback : value;
const rating = value => value == null ? '<span class="unrated">Not yet rated</span>' : `<strong>${escapeHtml(value)}</strong><small>/10</small>`;

await rm(output, { recursive: true, force: true });
await cp(source, output, { recursive: true });

const domain = (await readFile(path.join(source, 'CNAME'), 'utf8')).trim();
const baseUrl = `https://${domain}`;
const manifest = JSON.parse(await readFile(path.join(source, 'data/chocolates/index.json'), 'utf8'));
const chocolates = await Promise.all(manifest.map(async filename => JSON.parse(
  await readFile(path.join(source, 'data/chocolates', filename), 'utf8')
)));

function reviewPage(chocolate) {
  const review = chocolate.review?.length ? chocolate.review : ['Review coming soon.'];
  const summary = review[0].replace(/\s+/g, ' ').trim();
  const description = summary.length > 155 ? `${summary.slice(0, 152).replace(/\s+\S*$/, '')}…` : summary;
  const canonical = `${baseUrl}/reviews/${encodeURIComponent(chocolate.id)}/`;
  const imageUrl = chocolate.image ? new URL(chocolate.image, `${baseUrl}/`).href : null;
  const unitPrice = chocolate.price != null && chocolate.weight ? money(chocolate.price / chocolate.weight * 100) : 'Not available';
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: chocolate.name,
    ...(chocolate.brand ? { brand: { '@type': 'Brand', name: chocolate.brand } } : {}),
    ...(imageUrl ? { image: imageUrl } : {}),
    description,
    review: {
      '@type': 'Review',
      author: { '@type': 'Organization', name: 'A Couple of Squares' },
      reviewBody: review.join('\n\n'),
      ...(chocolate.dateReviewed ? { datePublished: chocolate.dateReviewed } : {}),
      ...(chocolate.deliciousness != null ? { reviewRating: { '@type': 'Rating', ratingValue: chocolate.deliciousness, bestRating: 10, worstRating: 0 } } : {})
    }
  };
  const reviewImage = chocolate.image
    ? `<figure class="review-image"><img src="../../${escapeHtml(chocolate.image)}" alt="${escapeHtml(chocolate.name)}"></figure>`
    : '';
  return `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(chocolate.name)} review — A Couple of Squares</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escapeHtml(chocolate.name)} review">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonical}">${imageUrl ? `
  <meta property="og:image" content="${escapeHtml(imageUrl)}">` : ''}
  <link rel="stylesheet" href="../../css/styles.css">
  <script type="application/ld+json">${escapeJson(structuredData)}</script>
  <script type="module" src="../../js/analytics.js"></script>
  <script type="module" src="../../js/review-page.js"></script>
</head>
<body>
  <header class="site-header shell"><a class="wordmark" href="../../index.html">A Couple of Squares</a><nav aria-label="Main navigation"><a class="active" href="../../index.html#catalogue">The Chocolate Shelf</a><a href="../../about.html">About</a></nav></header>
  <main class="standalone-review shell">
    <article class="review">
      <header><p class="eyebrow">${escapeHtml(chocolate.brand)} · ${escapeHtml(valueOr(chocolate.type))}</p><h1>${escapeHtml(chocolate.name)}</h1><div class="review-tags"><span>${escapeHtml(chocolate.primaryFlavour ?? 'Profile pending')}</span>${chocolate.secondaryFlavour ? `<span>${escapeHtml(chocolate.secondaryFlavour)}</span>` : ''}</div></header>
      <div class="review-layout">
        <div class="review-prose">${reviewImage}${review.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}<p class="verdict"><strong>${chocolate.wouldBuyAgain ? 'Yes, I would buy this again.' : 'No, I wouldn’t buy this again.'}</strong></p>${chocolate.productUrl ? `<a class="button" href="${escapeHtml(chocolate.productUrl)}" rel="noopener noreferrer" target="_blank">Visit retailer</a>` : ''}</div>
        <aside><div id="detail-wheel"></div><div class="detail-ratings"><div class="rating rating--hero"><span>Deliciousness</span>${rating(chocolate.deliciousness)}</div><div class="rating"><span>Technical</span>${rating(chocolate.technicalRating)}</div></div><dl class="detail-facts"><div><dt>Cocoa</dt><dd>${chocolate.cocoaPercentage != null ? `${escapeHtml(chocolate.cocoaPercentage)}%` : 'Not recorded'}</dd></div><div><dt>Origin</dt><dd>${escapeHtml(valueOr(chocolate.origin))}</dd></div><div><dt>Price / weight</dt><dd>${money(chocolate.price)}${chocolate.weight ? ` / ${escapeHtml(chocolate.weight)}g` : ''}</dd></div><div><dt>Price per 100g</dt><dd>${unitPrice}</dd></div><div><dt>Milk solids</dt><dd>${chocolate.milkSolids != null ? `${escapeHtml(chocolate.milkSolids)}%` : 'Not recorded'}</dd></div></dl></aside>
      </div>
    </article>
  </main>
  <footer><div class="shell footer-inner"><p class="wordmark">A Couple of Squares</p><p>Chocolate appreciation, without the pretension.</p></div></footer>
  <script id="review-data" type="application/json">${escapeJson(chocolate)}</script>
</body>
</html>`;
}

for (const chocolate of chocolates) {
  const directory = path.join(output, 'reviews', chocolate.id);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, 'index.html'), reviewPage(chocolate), 'utf8');
}

const urls = [
  { location: `${baseUrl}/` },
  { location: `${baseUrl}/about.html` },
  ...chocolates.map(chocolate => ({ location: `${baseUrl}/reviews/${encodeURIComponent(chocolate.id)}/`, modified: chocolate.dateReviewed }))
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(({ location, modified }) => `  <url><loc>${escapeHtml(location)}</loc>${modified ? `<lastmod>${escapeHtml(modified)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
await writeFile(path.join(output, 'sitemap.xml'), sitemap, 'utf8');
await writeFile(path.join(output, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`, 'utf8');

console.log(`Built ${chocolates.length} review pages in ${path.relative(root, output)}.`);
