import { categories, catalogUrl, filterGames, firstGame, parseAge } from './catalog.js';
import { accessBadge, ageLabel, backLink, button, escape, icon } from './ui.js';

const ages = ['4-5', '5-6', '6-8', '8-10', '10-12', '12-17'];

export function ageOptions(value, ranges = false) {
  const values = [...(ranges ? ages : []), ...Array.from({ length: 15 }, (_, index) => String(index + 3))];
  if (parseAge(value) && !values.includes(value)) values.unshift(value);
  return values.map(age => `<option value="${age}" ${value === age ? 'selected' : ''}>${ageLabel(parseAge(age))}</option>`).join('');
}

function topicOptions(all, selected, groups) {
  return groups.map(category => {
    const options = all.filter(item => item.category === category.id);
    return `
      <fieldset class="topic-group">
        <legend>${category.name}</legend>
        ${options.map(item => `<label class="check-option ${item.depth ? 'nested' : ''}">
          <input type="checkbox" name="topics" value="${escape(item.id)}" ${selected.includes(item.id) ? 'checked' : ''}>
          <span>${escape(item.name)}</span>
        </label>`).join('')}
      </fieldset>`;
  }).join('');
}

export function topicPicker(all, selected = [], category = '') {
  const groups = category ? categories.filter(item => item.id === category) : categories;
  return `
    <details class="topic-picker">
      <summary aria-label="Темы">${icon('book')} <span data-theme-caption>${selected.length ? `Выбрано тем · ${selected.length}` : 'Все темы'}</span>${icon('chevron')}</summary>
      <div class="topic-popover">
        <div class="topic-toolbar"><strong>Темы</strong>
          <button type="button" class="btn btn-secondary done-topics" data-action="close-topics">Готово</button>
        </div>
        ${topicOptions(all, selected, groups)}
      </div>
    </details>`;
}

function hero(featured) {
  const title = featured?.title ?? 'Мир безопасных приключений';
  const picture = 'assets/art/title.webp';
  const featurePanel = `
      <img src="${picture}" width="1440" height="960" alt="" fetchpriority="high" decoding="async">
      ${featured ? `<span class="feature-caption">
        <span class="feature-name"><small>Приключение · ${ageLabel(featured.ages)}</small><strong>${escape(title)}</strong></span>
        <span class="feature-arrow">${icon('arrowRight', 23)}</span>
      </span>` : ''}`;
  return `
    <section class="hero" aria-labelledby="main-title">
      <div class="hero-content">
        <h1 id="main-title" data-focus>Развивающие игры <span>для детей</span></h1>
        <p>Выберите игру по возрасту и интересам ребёнка или пройдите короткую анкету подбора.</p>
        <div class="actions">
          ${button('Подобрать игру', { href: '#quiz', glyph: 'sparkle' })}
          ${button('К каталогу', { href: '#catalog', style: 'light', after: 'arrowRight' })}
        </div>
      </div>
      ${featured
        ? `<a class="feature" href="#game/${firstGame}" aria-label="Мир безопасных приключений — открыть игру">${featurePanel}</a>`
        : `<div class="feature">${featurePanel}</div>`}
    </section>`;
}

function categoryTiles(filters) {
  return `
    <section class="category-section" aria-labelledby="categories-title">
      <h2 id="categories-title">Категории игр</h2>
      <div class="category-grid">
        ${categories.map(item => {
          const active = filters.category === item.id;
          const url = active ? catalogUrl({ ...filters, category: '', topics: [] }) : catalogUrl({ ...filters, category: item.id, topics: [] });
          return `<a class="category-tile ${item.tone}" ${active ? 'aria-current="true"' : ''} href="${escape(url)}">
            <span class="category-icon">${icon(item.icon, 27)}</span>
            <span class="category-label"><strong>${item.name}</strong><small>${item.description}</small></span>
            ${icon('arrowRight', 19)}
          </a>`;
        }).join('')}
      </div>
    </section>`;
}

function filterForm(filters, topics) {
  const selection = (value, label) => `<option value="${value}" ${filters.access === value ? 'selected' : ''}>${label}</option>`;
  return `
    <form class="filter-form" id="catalog-filters">
      <label class="filter-field">
        <span>Возраст</span>
        <span class="select-frame">${icon('calendar')}<select name="age"><option value="">Любой возраст</option>${ageOptions(filters.age, true)}</select>${icon('chevron')}</span>
      </label>
      <div class="filter-field">
        <span>Тематика</span>
        ${topicPicker(topics, filters.topics, filters.category)}
      </div>
      <label class="filter-field">
        <span>Доступ</span>
        <span class="select-frame">${icon('lock')}<select name="access">
          ${selection('', 'Все игры')}${selection('free', 'Открытые')}${selection('premium', 'По подписке')}
        </select>${icon('chevron')}</span>
      </label>
      <div class="reset-field"><button type="button" class="btn btn-plain reset-filters" data-action="reset-filters">${icon('cross', 17)} Сбросить</button></div>
    </form>`;
}

export function gameCard(game, topics, reason = '') {
  const primaryTopic = topics.find(item => item.id === game.topics[0]);
  return `
    <article class="game-card ${game.tone}">
      <a href="#game/${game.id}" class="game-card-link" aria-label="Открыть игру «${escape(game.title)}»">
        <div class="card-image">
          <img src="${escape(game.image)}" alt="" width="550" height="350" loading="lazy" decoding="async">
          ${accessBadge(game.access)}
        </div>
        <div class="card-content">
          <span class="subject">${escape(primaryTopic?.name)}</span>
          <h3>${escape(game.title)}</h3>
          <p>${escape(game.description)}</p>
          ${reason ? `<p class="reason">${icon('sparkle', 17)} ${escape(reason)}</p>` : ''}
          <div class="card-end">
            <span>${icon('calendar', 16)} ${ageLabel(game.ages)}</span>
            <span>${icon('clock', 16)} ${game.minutes} мин</span>
            <span class="card-arrow">${icon('arrowRight', 20)}</span>
          </div>
        </div>
      </a>
    </article>`;
}

function countText(count) {
  const ending = count % 100 >= 11 && count % 100 <= 14 ? 'игр'
    : count % 10 === 1 ? 'игра' : [2, 3, 4].includes(count % 10) ? 'игры' : 'игр';
  return `${count} ${ending}`;
}

export function catalogResults(entries, filters, topics) {
  const matched = filterGames(entries, filters, topics);
  const title = categories.find(item => item.id === filters.category)?.name ?? 'Каталог игр';
  const selected = [filters.category, filters.age, ...filters.topics, filters.access].filter(Boolean).length;
  return {
    title,
    count: countText(matched.length),
    grid: matched.length ? matched.map(game => gameCard(game, topics)).join('') : `
      <div class="empty results-empty">
        <span class="round-icon mint">${icon('search', 25)}</span>
        <h3>${filters.age || filters.access ? 'Нет игр с такими фильтрами' : 'Игры по этой теме скоро появятся'}</h3>
        <p>Выберите другую тему или вернитесь к полному каталогу.</p>
        ${button('Сбросить фильтры', { href: '#catalog', style: 'secondary' })}
      </div>`,
    chips: selected ? `<div class="filter-chips">
      ${filters.category ? `<button data-action="remove-filter" data-filter="category" type="button">${escape(title)} ${icon('cross', 14)}</button>` : ''}
      ${filters.topics.map(id => `<button data-action="remove-filter" data-filter="topic" data-topic="${escape(id)}" type="button">${escape(topics.find(item => item.id === id)?.name)} ${icon('cross', 14)}</button>`).join('')}
    </div>` : '',
  };
}

export function catalogView(entries, filters, topics) {
  const featured = entries.find(game => game.id === firstGame && game.status === 'published');
  const results = catalogResults(entries, filters, topics);
  return `
    ${hero(featured)}
    ${categoryTiles(filters)}
    <section class="catalog-section" id="catalog" aria-labelledby="catalog-title">
      <div class="section-head">
        <h2 id="catalog-title" tabindex="-1">${results.title}</h2>
        <span class="result-count" id="catalog-count" aria-live="polite">${results.count}</span>
      </div>
      ${filterForm(filters, topics)}
      <div id="filter-chips">${results.chips}</div>
      <div class="game-grid" id="game-grid">${results.grid}</div>
    </section>`;
}

export function gameView(game, topics, canPlay, catalog = '#catalog', account) {
  const redirect = `#signin?next=${encodeURIComponent(`#game/${game.id}`)}`;
  const start = game.kind === 'adventure' ? 'adventure.html' : `#play/${game.id}`;
  return `
    <section class="page-section">
      ${backLink('К каталогу', catalog)}
      <div class="detail-grid">
        <div class="detail-art ${game.tone}"><img src="${escape(game.image)}" alt="" width="720" height="590"></div>
        <div class="detail-content">
          ${accessBadge(game.access)}
          <h1 data-focus>${escape(game.title)}</h1>
          <p class="lead">${escape(game.description)}</p>
          <ul class="detail-meta">
            <li>${icon('calendar')} ${ageLabel(game.ages)}</li>
            <li>${icon('clock')} ${game.minutes} мин</li>
            <li>${icon('people')} ${escape(game.players)}</li>
          </ul>
          <div class="tags">${game.topics.map(id => `<span>${escape(topics.find(item => item.id === id)?.name)}</span>`).join('')}</div>
          <div class="actions">
            ${canPlay ? button('Играть', { href: start, glyph: 'play' })
              : button('Оформить подписку', { href: `#subscription?game=${game.id}`, glyph: 'lock' })}
            ${!canPlay && !account ? button('Войти', { href: redirect, style: 'plain' }) : ''}
          </div>
        </div>
      </div>
      <section class="instructions surface">
        <div class="round-icon mint">${icon('book', 23)}</div>
        <div><h2>Как играть</h2><p>${escape(game.instructions)}</p>${game.adult ? '<p class="with-adult">Для этой игры нужен взрослый.</p>' : ''}</div>
      </section>
    </section>`;
}
