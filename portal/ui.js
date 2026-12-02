import { icon as gameIcon } from '../src/icons.js';

const glyphs = {
  star: '<path d="m12 2.8 2.8 5.7 6.3.9-4.5 4.4 1 6.2-5.6-2.9L6.4 20l1-6.2-4.5-4.4 6.3-.9L12 2.8Z"/>',
  sparkle: '<path d="M12 2a7.5 7.5 0 0 0 8 8 7.5 7.5 0 0 0-8 8 7.5 7.5 0 0 0-8-8 7.5 7.5 0 0 0 8-8Zm7 14v5m-2.5-2.5h5"/>',
  book: '<path d="M12 6.5 8 4.8 3 5.5V19l5-.7 4 1.7 4-1.7 5 .7V5.5l-5-.7-4 1.7v13.4Z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M7.5 3.2v4.1m9-4.1v4.1M3.5 10h17"/>',
  user: '<circle cx="12" cy="8" r="3.4"/><path d="M4.6 20v-1.6a5.4 5.4 0 0 1 5.4-5.4h4a5.4 5.4 0 0 1 5.4 5.4V20"/>',
  filter: '<path d="M4 6h16M7 12h10m-7 6h4"/>',
  chevron: '<path d="m7 10 5 5 5-5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.3"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.3"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.3"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.3"/>',
  leaf: '<path d="M19.8 4.2C10 4 5 7 5 13a5 5 0 0 0 5 5c6 0 9-5 9.8-13.8ZM4 20c4-5 7-7.5 11-9.5"/>',
  cards: '<rect x="6" y="3.5" width="13.5" height="16.5" rx="2" transform="rotate(10 12.75 11.75)"/><path d="M4 7 2.7 16a2 2 0 0 0 1.8 2.3M13 8v7m-3.5-3.5h7"/>',
  arrowRight: '<path d="M4 12h15m-5-5 5 5-5 5"/>',
  arrowLeft: '<path d="M20 12H5m5 5-5-5 5-5"/>',
  checkMark: '<path d="m5 12 4 4L19 6"/>',
  cross: '<path d="m6 6 12 12M18 6 6 18"/>',
};

export function icon(name, size = 20) {
  if (!Object.hasOwn(glyphs, name)) return gameIcon(name);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true">${glyphs[name]}</svg>`;
}

const esc = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = value => String(value ?? '').replace(/[&<>"']/g, char => esc[char]);
export function ageLabel([min, max]) {
  if (min !== max) return `${min}–${max} лет`;
  const tail = min % 100;
  const ending = tail >= 11 && tail <= 14 ? 'лет' : min % 10 === 1 ? 'год' : [2, 3, 4].includes(min % 10) ? 'года' : 'лет';
  return `${min} ${ending}`;
}

const date = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', year: 'numeric' });
export function dateLabel(value) {
  return Number.isFinite(value) ? date.format(value) : '—';
}

export function button(text, { href, style = 'primary', glyph, after, action, attrs = '' } = {}) {
  const inner = `${glyph ? icon(glyph) : ''}<span>${escape(text)}</span>${after ? icon(after) : ''}`;
  if (href) return `<a href="${escape(href)}" class="btn btn-${style}" ${attrs}>${inner}</a>`;
  return `<button type="button" class="btn btn-${style}" ${action ? `data-action="${action}"` : ''} ${attrs}>${inner}</button>`;
}

export function backLink(text, href = '#catalog') {
  return button(text, { href, style: 'plain', glyph: 'arrowLeft' });
}

export function accessBadge(access) {
  const premium = access === 'premium';
  return `<span class="access ${premium ? 'members' : 'open'}">${icon(premium ? 'lock' : 'checkMark', 15)} ${premium ? 'По подписке' : 'Открытая'}</span>`;
}

export function messagePage({ title, text, glyph = 'grid', links = '' }) {
  return `<section class="page-section empty"><span class="round-icon mint">${icon(glyph, 26)}</span><h1 data-focus>${escape(title)}</h1><p>${escape(text)}</p>${links ? `<div class="actions centered">${links}</div>` : ''}</section>`;
}
