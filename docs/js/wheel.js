import { FLAVOURS } from './flavours.js';

const NS = 'http://www.w3.org/2000/svg';
const point = (cx, cy, radius, angle) => ({ x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) });
const segmentPath = (cx, cy, inner, outer, start, end) => {
  const a = point(cx, cy, outer, start), b = point(cx, cy, outer, end);
  if (!inner) return `M ${cx} ${cy} L ${a.x} ${a.y} A ${outer} ${outer} 0 0 1 ${b.x} ${b.y} Z`;
  const c = point(cx, cy, inner, end), d = point(cx, cy, inner, start);
  return `M ${a.x} ${a.y} A ${outer} ${outer} 0 0 1 ${b.x} ${b.y} L ${c.x} ${c.y} A ${inner} ${inner} 0 0 0 ${d.x} ${d.y} Z`;
};

export function createFlavourWheel({ interactive = false, selected = [], onToggle, intensities, primary, secondary, size = 320 } = {}) {
  const wrap = document.createElement('div');
  wrap.className = `flavour-wheel${interactive ? ' flavour-wheel--interactive' : ''}`;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 320 320');
  svg.setAttribute('role', interactive ? 'group' : 'img');
  svg.setAttribute('aria-label', interactive ? 'Filter by flavour category' : 'Chocolate flavour profile');
  const centre = 160, max = 130, angle = Math.PI * 2 / FLAVOURS.length;

  [1, 2, 3, 4, 5].forEach(level => {
    const ring = document.createElementNS(NS, 'circle');
    ring.setAttribute('cx', centre); ring.setAttribute('cy', centre); ring.setAttribute('r', max * level / 5);
    ring.setAttribute('class', 'wheel-ring'); svg.append(ring);
  });

  const hasScores = intensities && Object.values(intensities).some(value => Number.isFinite(value));
  FLAVOURS.forEach((flavour, index) => {
    const start = -Math.PI / 2 + index * angle + 0.015;
    const end = start + angle - 0.03;
    const score = hasScores ? Math.max(0, Math.min(5, Number(intensities[flavour.name] ?? intensities[flavour.name.toLowerCase()] ?? 0))) : null;
    const highlighted = !hasScores && (flavour.name === primary || flavour.name === secondary);
    const qualitativeRadius = flavour.name === primary ? max : flavour.name === secondary ? max * 0.68 : max * 0.2;
    const radius = interactive ? max : hasScores ? max * score / 5 : qualitativeRadius;
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', segmentPath(centre, centre, 8, Math.max(10, radius), start, end));
    path.setAttribute('fill', flavour.colour);
    path.setAttribute('class', `wheel-segment${selected.includes(flavour.name) ? ' is-selected' : ''}${!hasScores && !highlighted && !interactive ? ' is-muted' : ''}`);
    if (interactive) {
      path.setAttribute('tabindex', '0'); path.setAttribute('role', 'checkbox');
      path.setAttribute('aria-checked', selected.includes(flavour.name));
      path.setAttribute('aria-label', `${flavour.name}: ${flavour.examples}`);
      const activate = event => { if (event.type === 'click' || event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onToggle?.(flavour.name); } };
      path.addEventListener('click', activate); path.addEventListener('keydown', activate);
    }
    const title = document.createElementNS(NS, 'title');
    title.textContent = hasScores ? `${flavour.name}: ${score} out of 5` : `${flavour.name}: ${flavour.examples}`;
    path.append(title); svg.append(path);

    if (interactive) {
      const labelPoint = point(centre, centre, 99, start + angle / 2);
      const text = document.createElementNS(NS, 'text');
      text.setAttribute('x', labelPoint.x); text.setAttribute('y', labelPoint.y - 3);
      text.setAttribute('text-anchor', 'middle'); text.setAttribute('dominant-baseline', 'middle');
      text.setAttribute('class', `wheel-label${['Cocoa', 'Roasted', 'Earthy'].includes(flavour.name) ? ' wheel-label--light' : ''}`);
      const name = document.createElementNS(NS, 'tspan');
      name.setAttribute('x', labelPoint.x); name.setAttribute('class', 'wheel-label__name');
      name.textContent = flavour.name;
      const cue = document.createElementNS(NS, 'tspan');
      cue.setAttribute('x', labelPoint.x); cue.setAttribute('dy', '11'); cue.setAttribute('class', 'wheel-label__cue');
      cue.textContent = flavour.examples.split(',')[0];
      text.append(name, cue); svg.append(text);
    }
  });

  if (interactive) {
    const outline = document.createElementNS(NS, 'circle');
    outline.setAttribute('cx', centre); outline.setAttribute('cy', centre); outline.setAttribute('r', max + 2);
    outline.setAttribute('class', 'wheel-outline'); svg.append(outline);

    const centreDisc = document.createElementNS(NS, 'circle');
    centreDisc.setAttribute('cx', centre); centreDisc.setAttribute('cy', centre); centreDisc.setAttribute('r', 22);
    centreDisc.setAttribute('class', 'wheel-centre'); svg.append(centreDisc);
    const centreLabel = document.createElementNS(NS, 'text');
    centreLabel.setAttribute('x', centre); centreLabel.setAttribute('y', centre - 2);
    centreLabel.setAttribute('text-anchor', 'middle'); centreLabel.setAttribute('class', 'wheel-centre-label');
    const centreTop = document.createElementNS(NS, 'tspan');
    centreTop.setAttribute('x', centre); centreTop.textContent = 'FIND';
    const centreBottom = document.createElementNS(NS, 'tspan');
    centreBottom.setAttribute('x', centre); centreBottom.setAttribute('dy', '8'); centreBottom.textContent = 'YOURS';
    centreLabel.append(centreTop, centreBottom); svg.append(centreLabel);
  }
  wrap.append(svg);
  if (!interactive) {
    const legend = document.createElement('ul');
    legend.className = 'wheel-legend';
    const legendItems = hasScores
      ? FLAVOURS.map(flavour => ({
          flavour,
          label: `${Math.max(0, Math.min(5, Number(intensities[flavour.name] ?? intensities[flavour.name.toLowerCase()] ?? 0)))}/5`
        }))
      : [
          primary && { flavour: FLAVOURS.find(flavour => flavour.name === primary), label: 'Primary' },
          secondary && { flavour: FLAVOURS.find(flavour => flavour.name === secondary), label: 'Secondary' }
        ].filter(item => item?.flavour);

    legendItems.forEach(({ flavour, label }) => {
      const item = document.createElement('li');
      item.innerHTML = `<span class="wheel-key" style="--key-colour:${flavour.colour}" aria-hidden="true"></span><strong>${flavour.name}</strong><span>${label}</span>`;
      legend.append(item);
    });
    wrap.append(legend);

    const note = document.createElement('p'); note.className = 'wheel-note';
    note.textContent = hasScores ? 'Intensity profile · 0 not detected to 5 dominant' : 'Qualitative profile · intensity scores not yet recorded';
    wrap.append(note);
  }
  return wrap;
}
