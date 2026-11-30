import { FLAVOURS, flavourByName } from './flavours.js';
import { createFlavourWheel } from './wheel.js';

const state = { chocolates: [], wheel: new Set() };
const $ = selector => document.querySelector(selector);
const money = value => value == null ? 'Not recorded' : new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(value);
const valueOr = (value, fallback = 'Not recorded') => value == null || value === '' ? fallback : value;
const rating = value => value == null ? '<span class="unrated">Not yet rated</span>' : `<strong>${value}</strong><small>/10</small>`;

function populateControls() {
  const flavourOptions = FLAVOURS.map(({ name }) => `<option value="${name}">${name}</option>`).join('');
  $('#primary').insertAdjacentHTML('beforeend', flavourOptions); $('#secondary').insertAdjacentHTML('beforeend', flavourOptions);
  [...new Set(state.chocolates.map(c => c.type).filter(Boolean))].sort().forEach(type => $('#type').insertAdjacentHTML('beforeend', `<option value="${type}">${type}</option>`));
}

function renderWheel(lastSelected) {
  const host = $('#main-wheel'); host.replaceChildren(createFlavourWheel({ interactive: true, selected: [...state.wheel], onToggle: toggleWheel }));
  $('#clear-wheel').hidden = !state.wheel.size;
  if (lastSelected) { const item = flavourByName(lastSelected); $('#flavour-info').innerHTML = `<strong>${item.name}</strong><span>${item.description} <i>${item.examples}.</i></span>`; }
  else if (!state.wheel.size) $('#flavour-info').innerHTML = '<strong>Choose a flavour</strong><span>Select a segment to learn more and filter the shelf.</span>';
}
function toggleWheel(name) { state.wheel.has(name) ? state.wheel.delete(name) : state.wheel.add(name); renderWheel(name); render(); }

function rangeMatch(value, range) { if (!range) return true; if (value == null) return false; const [min, max] = range.split('-').map(Number); return value >= min && value <= max; }
function filtered() {
  const query = $('#search').value.trim().toLowerCase();
  return state.chocolates.filter(c => (!query || `${c.name} ${c.brand}`.toLowerCase().includes(query)) &&
    (!$('#type').value || c.type === $('#type').value) && (!$('#primary').value || c.primaryFlavour === $('#primary').value) &&
    (!$('#secondary').value || c.secondaryFlavour === $('#secondary').value) && rangeMatch(c.cocoaPercentage, $('#cocoa').value) &&
    rangeMatch(c.price, $('#price').value) && (!$('#buy-again').value || String(c.wouldBuyAgain) === $('#buy-again').value) &&
    (!state.wheel.size || [c.primaryFlavour, c.secondaryFlavour].some(f => state.wheel.has(f))));
}
function sorted(items) {
  const sort = $('#sort').value, missing = v => v == null ? -Infinity : v;
  return [...items].sort((a, b) => {
    if (sort === 'alphabetical') return a.name.localeCompare(b.name);
    if (sort === 'price') return (a.price ?? Infinity) - (b.price ?? Infinity);
    if (sort === 'unitPrice') return (a.price != null && a.weight ? a.price / a.weight : Infinity) - (b.price != null && b.weight ? b.price / b.weight : Infinity);
    if (sort === 'cocoa') return missing(b.cocoaPercentage) - missing(a.cocoaPercentage);
    if (sort === 'technical') return missing(b.technicalRating) - missing(a.technicalRating);
    if (sort === 'recent') return String(b.dateReviewed ?? '').localeCompare(String(a.dateReviewed ?? ''));
    return missing(b.deliciousness) - missing(a.deliciousness);
  });
}
function card(c) {
  const article = document.createElement('article'); article.className = 'chocolate-card';
  const fallbackLabel = c.cocoaPercentage != null ? `${c.cocoaPercentage}%` : 'A couple<br>of squares';
  const cardImage = c.image
    ? `<img src="${c.image}" alt="" loading="lazy"><span class="bar-fallback" hidden>${fallbackLabel}</span>`
    : `<span>${fallbackLabel}</span>`;
  article.innerHTML = `<a class="card-hit" href="reviews/${c.id}/" aria-label="Read review of ${c.name}"></a><div class="bar-art${c.image ? ' bar-art--photo' : ''}" aria-hidden="true">${cardImage}</div><div class="card-body"><p class="brand">${c.brand}</p><h3>${c.name}</h3><div class="flavour-tags"><span style="--tag:${flavourByName(c.primaryFlavour)?.colour}">${c.primaryFlavour ?? 'Flavour pending'}</span>${c.secondaryFlavour ? `<span style="--tag:${flavourByName(c.secondaryFlavour)?.colour}">${c.secondaryFlavour}</span>` : ''}</div><dl class="card-facts"><div><dt>Type</dt><dd>${valueOr(c.type)}</dd></div><div><dt>Price</dt><dd>${money(c.price)}${c.weight ? ` · ${c.weight}g` : ''}</dd></div></dl><div class="ratings"><div class="rating rating--hero"><span>Deliciousness</span>${rating(c.deliciousness)}</div><div class="rating"><span>Technical</span>${rating(c.technicalRating)}</div></div><p class="buy-again ${c.wouldBuyAgain ? 'yes' : 'no'}">${c.wouldBuyAgain ? 'Would buy again' : 'Wouldn’t buy again'}</p><span class="read-review">Read the review</span></div>`;
  const image = article.querySelector('.bar-art img');
  image?.addEventListener('error', () => {
    article.querySelector('.bar-fallback').hidden = false;
    article.querySelector('.bar-art').classList.remove('bar-art--photo');
    image.remove();
  });
  article.querySelector('.card-hit').addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openReview(c);
  });
  return article;
}
function render() {
  const items = sorted(filtered()), list = $('#chocolate-list'); list.replaceChildren(...items.map(card));
  $('#result-count').textContent = `${items.length} ${items.length === 1 ? 'chocolate' : 'chocolates'}`; $('#empty').hidden = items.length > 0;
}
function openReview(c) {
  const unit = c.price != null && c.weight ? money(c.price / c.weight * 100) : 'Not available';
  const reviewImage = c.image ? `<figure class="review-image"><img src="${c.image}" alt="${c.name}" loading="lazy"></figure>` : '';
  $('#review-content').innerHTML = `<article class="review"><header><p class="eyebrow">${c.brand} · ${valueOr(c.type)}</p><h2>${c.name}</h2><div class="review-tags"><span>${c.primaryFlavour ?? 'Profile pending'}</span><span>${c.secondaryFlavour ?? ''}</span></div></header><div class="review-layout"><div class="review-prose">${reviewImage}${(c.review ?? []).map(p => `<p>${p}</p>`).join('') || '<p>Review coming soon.</p>'}<p class="verdict"><strong>${c.wouldBuyAgain ? 'Yes, I would buy this again.' : 'No, I wouldn’t buy this again.'}</strong></p>${c.productUrl ? `<a class="button" href="${c.productUrl}" rel="noopener noreferrer" target="_blank">Visit retailer</a>` : ''}</div><aside><div id="detail-wheel"></div><div class="detail-ratings"><div class="rating rating--hero"><span>Deliciousness</span>${rating(c.deliciousness)}</div><div class="rating"><span>Technical</span>${rating(c.technicalRating)}</div></div><dl class="detail-facts"><div><dt>Cocoa</dt><dd>${c.cocoaPercentage != null ? `${c.cocoaPercentage}%` : 'Not recorded'}</dd></div><div><dt>Origin</dt><dd>${valueOr(c.origin)}</dd></div><div><dt>Price / weight</dt><dd>${money(c.price)}${c.weight ? ` / ${c.weight}g` : ''}</dd></div><div><dt>Price per 100g</dt><dd>${unit}</dd></div><div><dt>Milk solids</dt><dd>${c.milkSolids != null ? `${c.milkSolids}%` : 'Not recorded'}</dd></div></dl></aside></div></article>`;
  $('#review-content .review-image img')?.addEventListener('error', event => event.currentTarget.closest('figure').remove());
  $('#detail-wheel').append(createFlavourWheel({ intensities: c.flavours, primary: c.primaryFlavour, secondary: c.secondaryFlavour, size: 260 }));
  const dialog = $('#review-dialog');
  dialog.showModal();
  document.body.classList.add('review-open');
  history.replaceState(null, '', `#review=${c.id}`);
}
function resetAll() {
  HTMLFormElement.prototype.reset.call($('#filters'));
  state.wheel.clear();
  renderWheel();
  render();
}

async function init() {
  try {
    const manifestResponse = await fetch('data/chocolates/index.json');
    if (!manifestResponse.ok) throw new Error('Could not load review index');
    const filenames = await manifestResponse.json();
    state.chocolates = await Promise.all(filenames.map(async filename => {
      const response = await fetch(`data/chocolates/${filename}`);
      if (!response.ok) throw new Error(`Could not load review: ${filename}`);
      return response.json();
    }));
  }
  catch (error) { $('#chocolate-list').innerHTML = `<p class="load-error">The chocolate shelf could not be loaded. Please try refreshing the page.</p>`; return; }
  populateControls(); renderWheel(); render();
  $('#filters').addEventListener('input', render); $('#reset-filters').addEventListener('click', resetAll);
  $('#clear-wheel').addEventListener('click', () => { state.wheel.clear(); renderWheel(); render(); }); $('#empty button').addEventListener('click', resetAll);
  $('#review-dialog').querySelector('.dialog-close').addEventListener('click', () => $('#review-dialog').close());
  $('#review-dialog').addEventListener('close', () => {
    document.body.classList.remove('review-open');
    history.replaceState(null, '', location.pathname);
  });
  const id = new URLSearchParams(location.hash.replace('#', '')).get('review'); const match = state.chocolates.find(c => c.id === id); if (match) openReview(match);
}
init();
