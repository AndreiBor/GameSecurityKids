import {
  allGames, answers, catalogUrl, categories, coverOptions, filtersFrom, nextQuestion, parseAge, topicsFor,
} from './catalog.js';
import { catalogResults, catalogView, gameView } from './catalog-view.js';
import { quizView, resultsView } from './quiz-view.js';
import {
  accountFor, beginOrder, confirmLogin, emailAddress, expireDemoPlan, hasAccess, isContactValid, newLogin, readState, readTab,
  refund, returnPath, saveState, saveTab, settleOrder,
} from './demo.js';
import { accountView, checkoutView, confirmView, signinView, subscriptionView } from './account-view.js';
import { editorGate, editorView } from './editor.js';
import { initialRun, playable, playView, updateRun } from './play.js';
import { backLink, button, escape, icon, messagePage } from './ui.js';

const app = document.querySelector('#app');
const header = document.querySelector('#site-header');
const footer = document.querySelector('#site-footer');
const state = readState();
const tab = readTab();
let route;
let notice = '';
let deletePending = false;
let runKey = '';
let run;
let runGame;

const entries = () => allGames(state.edits);
const topics = () => topicsFor(state.topics);
const findGame = id => entries().find(game => game.id === id);
function published(id) {
  const game = findGame(id);
  return game?.status === 'published' ? game : undefined;
}

function routeFromHash() {
  const [path, query] = location.hash.slice(1).split('?', 2);
  const [name, id] = path.split('/');
  return { name: name || 'home', id, params: new URLSearchParams(query) };
}

function brand() {
  return `<a class="brand" href="#" aria-label="Игротека — главная"><span class="brand-mark">${icon('sparkle', 25)}</span><strong>Игротека</strong></a>`;
}

function chrome(account) {
  const active = name => route.name === name ? 'aria-current="page"' : '';
  header.innerHTML = `<div class="container header-inner">
    ${brand()}
    <nav class="main-nav" aria-label="Основное меню">
      <a href="#catalog" ${['home', 'catalog'].includes(route.name) ? 'aria-current="page"' : ''}>Каталог игр</a>
      <a href="#quiz" ${active('quiz')}>Подобрать игру</a>
      <a href="#subscription" ${active('subscription')}>Подписка</a>
    </nav>
    <a class="profile-link" href="${account ? '#account' : '#signin'}" ${active(account ? 'account' : 'signin')}>
      ${icon('user', 19)}<span>${account ? 'Личный кабинет' : 'Войти'}</span>
    </a>
  </div>`;
}

footer.innerHTML = `<div class="container footer-inner">
  ${brand()}
  <nav aria-label="Разделы внизу страницы">
    <a href="#catalog">Каталог</a><a href="#quiz">Подбор игр</a><a href="#subscription">Подписка</a>
  </nav>
  <a class="editor-link" href="#editor">${icon('grid', 17)} Демо-редактор</a>
</div>`;

function unavailable() {
  return messagePage({
    title: 'Игра недоступна', text: 'В каталоге есть другие игры с открытым доступом.',
    links: button('К каталогу', { href: '#catalog', after: 'arrowRight' }),
  });
}

function activityView(game, account, preview) {
  if (!game || !playable(game)) return unavailable();
  if (!preview && game.access === 'premium' && !hasAccess(account)) {
    return messagePage({
      title: 'Игра по подписке', text: `«${game.title}» доступна с активной подпиской.`, glyph: 'lock',
      links: button(account ? 'Оформить подписку' : 'Войти', {
        href: account ? `#subscription?game=${game.id}` : `#signin?next=${encodeURIComponent(`#play/${game.id}`)}`,
        glyph: account ? 'lock' : 'user',
      }) + backLink('К описанию игры', `#game/${game.id}`),
    });
  }
  if (game.kind === 'adventure') {
    return messagePage({
      title: game.title, text: game.instructions, glyph: 'shield',
      links: button('Играть', { href: 'adventure.html', glyph: 'play' }),
    });
  }
  if (runKey !== location.hash) {
    runKey = location.hash;
    run = initialRun();
  }
  runGame = game;
  return playView(game, run, preview ? `#editor?game=${game.id}` : `#game/${game.id}`);
}

function view(account) {
  switch (route.name) {
    case 'home':
    case 'catalog': {
      const currentTopics = topics();
      const filters = filtersFrom(route.params, currentTopics);
      tab.catalog = catalogUrl(filters);
      saveTab(tab);
      return catalogView(entries(), filters, currentTopics);
    }
    case 'game': {
      const game = published(route.id);
      return game ? gameView(game, topics(), game.access === 'free' || hasAccess(account), tab.catalog || '#catalog', account) : unavailable();
    }
    case 'play':
      return activityView(published(route.id), account, false);
    case 'preview':
      return tab.editor ? activityView(tab.preview?.id === route.id ? tab.preview : findGame(route.id), account, true) : editorGate();
    case 'quiz':
      if (tab.quiz?.age && !nextQuestion(tab.quiz, topics())) return resultsView(tab.quiz, entries(), topics());
      return quizView(tab.quiz, topics());
    case 'signin':
      return signinView(tab.login, returnPath(route.params.get('next')), notice);
    case 'confirm':
      return confirmView(tab.login, route.params.get('token'), accountFor(state, tab.login?.email), notice);
    case 'subscription':
      return subscriptionView(account, published(route.params.get('game')));
    case 'checkout':
      return account ? checkoutView(account, published(route.params.get('game')), notice)
        : signinView(tab.login, returnPath(location.hash), notice);
    case 'account':
      return account ? accountView(account, notice, deletePending) : signinView(tab.login, '#account', notice);
    case 'editor': {
      if (!tab.editor) return editorGate();
      const selected = route.params.get('game');
      const game = tab.preview?.id === selected ? tab.preview : selected === 'new' ? null : findGame(selected) ?? entries()[0];
      return editorView(entries(), game, topics(), state, account, notice);
    }
    default:
      return messagePage({
        title: 'Такой страницы нет', text: 'Вернитесь в каталог, чтобы выбрать игру.',
        links: button('К каталогу', { href: '#catalog', after: 'arrowRight' }),
      });
  }
}

function render(focus = false) {
  route = routeFromHash();
  if (/^#(?:map|album|bonus|play\/(?:park|internet))$/.test(location.hash)) {
    location.replace(`adventure.html${location.hash}`);
    return;
  }
  if (location.hash !== runKey) runKey = '';
  runGame = undefined;
  const account = accountFor(state);
  chrome(account);
  app.innerHTML = view(account);
  const heading = app.querySelector('[data-focus]') ?? document.querySelector('#catalog-title');
  document.title = route.name === 'home' || route.name === 'catalog' ? 'Игротека — развивающие игры для детей'
    : `${heading?.textContent ?? 'Игры'} — Игротека`;
  if (focus && heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function enter(focus = true) {
  render(focus);
  if (route.name === 'catalog') {
    document.querySelector('#catalog')?.scrollIntoView();
    if (focus) document.querySelector('#catalog-title')?.focus({ preventScroll: true });
  } else {
    window.scrollTo(0, 0);
  }
}

function navigate(hash, message = '') {
  if (location.hash !== hash) history.pushState(null, '', hash);
  notice = message;
  deletePending = false;
  enter();
}

function selectedTopics(data) {
  const allowed = new Set(topics().map(item => item.id));
  return [...new Set(data.getAll('topics'))].filter(id => allowed.has(id));
}

function updateTopicCaption(picker) {
  const count = picker.querySelectorAll('input:checked').length;
  picker.querySelector('[data-theme-caption]').textContent = count ? `Выбрано тем · ${count}` : 'Все темы';
  picker.querySelector('summary').setAttribute('aria-label', count ? `Темы · выбрано ${count}` : 'Темы');
}

function showFilters(filters, form) {
  const currentTopics = topics();
  const url = catalogUrl(filters);
  history.replaceState(null, '', url);
  tab.catalog = url;
  saveTab(tab);
  route = routeFromHash();

  const results = catalogResults(entries(), filters, currentTopics);
  document.querySelector('#catalog-title').textContent = results.title;
  document.querySelector('#catalog-count').textContent = results.count;
  document.querySelector('#filter-chips').innerHTML = results.chips;
  document.querySelector('#game-grid').innerHTML = results.grid;
  updateTopicCaption(form.querySelector('.topic-picker'));
}

function onFilterChange(form) {
  const data = new FormData(form);
  const current = filtersFrom(route.params, topics());
  showFilters({ ...current, age: String(data.get('age')), access: String(data.get('access')), topics: selectedTopics(data) }, form);
}

function saveQuiz(quiz) {
  tab.quiz = quiz;
  saveTab(tab);
  render(true);
  window.scrollTo(0, 0);
}

function requestLogin(data) {
  const email = emailAddress(data.get('email'));
  if (!isContactValid(email)) {
    notice = 'Укажите адрес электронной почты.';
    render(true);
    return;
  }
  const next = returnPath(data.get('next'));
  if (tab.login?.email === email && Date.now() - tab.login.sentAt < 30_000 && tab.login.expires > Date.now()) {
    tab.login.next = next;
  } else {
    tab.login = newLogin(email, next);
  }
  saveTab(tab);
  navigate(`#signin?next=${encodeURIComponent(next)}`, 'Ссылка готова в демо-ящике.');
}

function completeLogin(data) {
  const next = confirmLogin(state, tab, data.get('token'), data.has('adult'));
  if (!next) {
    notice = 'Подтверждение входа недоступно. Запросите новую ссылку.';
    render(true);
    return;
  }
  saveTab(tab);
  saveState(state);
  navigate(next, 'Вы вошли в демонстрационный аккаунт.');
}

function audit(text) {
  state.audit.unshift({ text, date: Date.now(), author: 'Демо-редактор' });
  state.audit = state.audit.slice(0, 30);
}

function saveGame(data, mode) {
  if (!tab.editor) return;
  const error = document.querySelector('#editor-error');
  const current = tab.preview?.id === data.get('id') ? tab.preview : findGame(data.get('id'));
  const value = name => String(data.get(name) ?? '').trim();
  const id = current?.id ?? `cards-${crypto.randomUUID().slice(0, 8)}`;
  const min = Number(data.get('min'));
  const max = Number(data.get('max'));
  const minutes = Number(data.get('minutes'));
  const themes = selectedTopics(data);
  const title = value('title');
  const description = value('description');
  const instructions = value('instructions');
  const players = value('players');
  const image = value('image');
  const access = value('access');
  const cards = value('cards').split('\n').map(line => line.trim()).filter(Boolean);
  if (!title || !description || !instructions || !players || !themes.length || !parseAge(`${min}-${max}`)
      || !Number.isInteger(minutes) || minutes < 1 || minutes > 120 || !coverOptions.some(([uri]) => uri === image)
      || !['free', 'premium'].includes(access) || ((!current || current.kind === 'cards') && !cards.length)) {
    error.textContent = 'Проверьте название, описание, возраст, длительность и темы. Для карточной игры добавьте хотя бы одну карточку.';
    return;
  }

  const game = {
    ...(current ?? { kind: 'cards', tone: 'peach', trains: [] }),
    id, title, description, instructions, image, access, players, minutes, ages: [min, max], topics: themes,
    adult: data.has('adult'),
    status: mode === 'publish' ? 'published' : mode === 'draft' ? 'draft' : current?.status ?? 'draft',
  };
  if (game.kind === 'cards') {
    game.cards = cards;
    game.privateCards = data.has('private-cards');
  }
  if (!playable(game)) {
    error.textContent = 'Сборка игры недоступна.';
    return;
  }

  if (mode === 'preview') {
    tab.preview = game;
    saveTab(tab);
    navigate(`#preview/${id}`);
    return;
  }

  state.edits = [...state.edits.filter(item => item.id !== id), game];
  delete tab.preview;
  saveTab(tab);
  audit(`${game.title} · ${game.status === 'published' ? 'опубликована' : 'сохранён черновик'}`);
  saveState(state);
  navigate(`#editor?game=${id}`, mode === 'publish' ? 'Игра опубликована в демо-каталоге.' : 'Черновик сохранён.');
}

function addTopic(data) {
  if (!tab.editor) return;
  const name = String(data.get('name') ?? '').trim();
  const category = data.get('category');
  const error = document.querySelector('#topic-error');
  if (!name || !categories.some(item => item.id === category)
      || topics().some(item => item.category === category && item.name.toLowerCase() === name.toLowerCase())) {
    error.textContent = 'Введите новое название темы для выбранной категории.';
    return;
  }
  state.topics.push({ id: `topic-${crypto.randomUUID().slice(0, 8)}`, name, category });
  saveState(state);
  notice = 'Тема теперь доступна в каталоге и редакторе.';
  render();
}

const forms = {
  'quiz-setup': data => {
    const age = parseAge(String(data.get('age')));
    if (age && age[0] === age[1]) saveQuiz({ age: age[0], topics: selectedTopics(data), answers: {} });
  },
  'request-login': requestLogin,
  'confirm-login': completeLogin,
  'begin-order': data => {
    if (beginOrder(accountFor(state), data.has('renew'))) {
      saveState(state);
      notice = '';
      render(true);
    }
  },
  'edit-game': (data, buttonEl) => saveGame(data, buttonEl?.value ?? 'draft'),
  'edit-topic': addTopic,
};

app.addEventListener('submit', event => {
  const form = event.target;
  event.preventDefault();
  forms[form.getAttribute('id')]?.(new FormData(form), event.submitter);
});

app.addEventListener('change', event => {
  if (event.target.form?.getAttribute('id') === 'catalog-filters') onFilterChange(event.target.form);
  else if (event.target.name === 'topics') {
    const picker = event.target.closest('.topic-picker');
    if (picker) updateTopicCaption(picker);
  }
});

function setPayment(status) {
  const account = accountFor(state);
  const pending = account?.orders.find(item => item.status === 'pending');
  if (pending && settleOrder(account, pending.id, status)) {
    saveState(state);
    notice = status === 'succeeded' ? 'Тестовый платёж подтверждён.' : '';
    render(true);
  }
}

function demoPayment(action) {
  const account = accountFor(state);
  if (!tab.editor || !hasAccess(account)) return;
  if (action === 'simulate-renew' || action === 'simulate-renew-fail') {
    const succeeded = action === 'simulate-renew';
    const order = beginOrder(account, true, Date.now(), true);
    if (!order?.recurring || !settleOrder(account, order.id, succeeded ? 'succeeded' : 'failed')) return;
    notice = succeeded ? 'Продление добавило один календарный месяц.' : 'Тестовое продление отклонено. Оплаченный доступ сохранён.';
  } else if (action === 'simulate-refund') {
    if (!refund(account)) return;
    notice = hasAccess(account) ? 'Возврат подтверждён. Предыдущий оплаченный срок сохранён.' : 'Возврат подтверждён. Доступ за этот период завершён.';
  } else {
    if (!expireDemoPlan(account)) return;
    notice = 'Срок подписки истёк.';
  }
  saveState(state);
  render();
}

function nextMove(action, value) {
  const current = runGame;
  if (!current || !run) return;
  if (route.name !== 'preview' && current.access === 'premium' && !hasAccess(accountFor(state))) {
    render(true);
    return;
  }
  run = updateRun(current, run, action, Number(value));
  render();
  if (action === 'pick') {
    (app.querySelector('[data-action="mini-next"]') ?? app.querySelector(`[data-index="${Number(value)}"]`))?.focus();
  } else {
    app.querySelector('[data-run-focus]')?.focus({ preventScroll: true });
  }
}

const actions = {
  'reset-filters': () => navigate('#catalog'),
  'remove-filter': ({ filter, topic }) => {
    const values = filtersFrom(route.params, topics());
    if (filter === 'category') navigate(catalogUrl({ ...values, category: '', topics: [] }));
    else {
      const form = document.querySelector('#catalog-filters');
      for (const input of form.querySelectorAll('input[name="topics"]')) {
        if (input.value === topic) input.checked = false;
      }
      onFilterChange(form);
      form.querySelector('summary')?.focus();
    }
  },
  'quiz-answer': ({ answer, skill }) => {
    const question = tab.quiz && nextQuestion(tab.quiz, topics());
    if (question?.id === skill && answers.some(([id]) => id === answer)) {
      saveQuiz({ ...tab.quiz, answers: { ...tab.quiz.answers, [skill]: answer } });
    }
  },
  'quiz-reset': () => saveQuiz(null),
  'pay-success': () => setPayment('succeeded'),
  'pay-fail': () => setPayment('failed'),
  'toggle-renewal': () => {
    const account = accountFor(state);
    if (!hasAccess(account)) return;
    account.plan.renew = !account.plan.renew;
    saveState(state);
    notice = account.plan.renew ? 'Автопродление включено в демо-режиме.' : 'Автопродление отключено. Оплаченный срок сохранён.';
    render();
  },
  'logout': () => {
    state.email = '';
    saveState(state);
    navigate('#signin', 'Вы вышли из аккаунта.');
  },
  'delete-request': () => {
    deletePending = true;
    render();
    app.querySelector('[data-action="delete-confirm"]')?.focus();
  },
  'delete-cancel': () => {
    deletePending = false;
    render();
    app.querySelector('[data-action="delete-request"]')?.focus();
  },
  'delete-confirm': () => {
    if (!deletePending || !accountFor(state)) return;
    state.accounts = state.accounts.filter(item => item.email !== state.email);
    state.email = '';
    saveState(state);
    navigate('#signin', 'Демонстрационный аккаунт удалён.');
  },
  'editor-enter': () => {
    tab.editor = true;
    saveTab(tab);
    navigate('#editor');
  },
  'editor-exit': () => {
    delete tab.editor;
    delete tab.preview;
    saveTab(tab);
    navigate('#catalog');
  },
  'archive-game': ({ id }) => {
    const game = findGame(id);
    if (!tab.editor || game?.status !== 'published') return;
    state.edits = [...state.edits.filter(item => item.id !== id), { ...game, status: 'archived' }];
    delete tab.preview;
    saveTab(tab);
    audit(`${game.title} · снята с публикации`);
    saveState(state);
    navigate(`#editor?game=${id}`, 'Игра снята с публикации.');
  },
};

app.addEventListener('click', event => {
  const target = event.target.closest('button[data-action]');
  if (!target) return;
  const { action, index } = target.dataset;
  if (action === 'close-topics') closeTopics(target.closest('details'));
  else if (action.startsWith('mini-')) nextMove(action.slice(5), index);
  else if (action.startsWith('simulate-')) demoPayment(action);
  else actions[action]?.(target.dataset);
});

function closeTopics(picker) {
  picker.open = false;
  picker.querySelector('summary')?.focus();
}

document.addEventListener('click', event => {
  for (const picker of document.querySelectorAll('.topic-picker[open]')) {
    if (!picker.contains(event.target)) picker.open = false;
  }
});

document.addEventListener('keydown', event => {
  const picker = event.target.closest('.topic-picker[open]');
  if (event.key === 'Escape' && picker) closeTopics(picker);
});

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  document.querySelector('#content').focus();
});

window.addEventListener('hashchange', () => {
  notice = '';
  deletePending = false;
  enter();
});

enter(false);
