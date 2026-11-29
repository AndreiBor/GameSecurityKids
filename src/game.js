import { bonus, chapters, clues } from './stories.js';
import { characters, displays, stages } from './illustrations.js?v=3';
import { icon } from './icons.js';
import { worldView } from './stage.js';

const app = document.querySelector('#app');
const mapLink = document.querySelector('#map-link');
const albumLink = document.querySelector('#album-link');
const storageKey = 'game-security-kids-v1';
const chapterIds = Object.keys(chapters);
const correctClues = clues.filter((clue) => clue.signal);
const moodLabels = {
  calm: 'Лера спокойна',
  happy: 'Лера радуется',
  surprised: 'Лера удивлена',
  worried: 'Лера встревожена',
  sad: 'Лера грустит',
  thoughtful: 'Лера задумалась',
};

let progress = restoreProgress();
let route = { name: 'home' };
let practice = { index: 0, answer: null };
let clueFeedback = '';
let playing = null;

function restoreProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    const record = (value) => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    return { runs: record(stored?.runs), medals: record(stored?.medals) };
  } catch {
    return { runs: {}, medals: {} };
  }
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    // The current session remains playable if browser storage is unavailable.
  }
}

function newRun(id) {
  return { node: chapters[id].start, line: 0, found: [] };
}

function getRun(id) {
  const chapter = chapters[id];
  const run = progress.runs[id];
  if (run?.node === '$result' && progress.medals[id] === true) return run;

  const node = run && Object.hasOwn(chapter.nodes, run.node) ? chapter.nodes[run.node] : null;
  if (!node || !Number.isInteger(run.line) || run.line < 0 || run.line >= node.lines.length) {
    return newRun(id);
  }

  const storedClues = Array.isArray(run.found) ? run.found : [];
  return { ...run, found: correctClues.map(({ id }) => id).filter((clue) => storedClues.includes(clue)) };
}

const htmlEscapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (value) => String(value).replace(/[&<>"']/g, (character) => htmlEscapes[character]);
const art = (name) => `assets/art/${name}.webp`;
const medalCount = () => chapterIds.filter((id) => progress.medals[id] === true).length;

function currentRoute() {
  const hash = location.hash.slice(1);
  if (hash === 'map' || hash === 'album' || hash === 'bonus') return { name: hash };
  const match = /^play\/(park|internet)$/.exec(hash);
  return match ? { name: 'story', id: match[1] } : { name: 'home' };
}

function navigate(hash) {
  if (location.hash !== hash) history.pushState(null, '', hash);
  enterRoute(true);
}

function enterRoute(focus = false) {
  stopAudio();
  route = currentRoute();
  clueFeedback = '';
  if (route.name === 'bonus') practice = { index: 0, answer: null };
  render(focus ? 'title' : '', true);

  if (route.name === 'map') {
    document.querySelector('#map')?.scrollIntoView({ block: 'start' });
  } else {
    window.scrollTo(0, 0);
  }
  narrateDialogue();
}

function action(label, actionName, { style = 'primary', glyph = 'arrow', value = '' } = {}) {
  return `<button type="button" class="button button-${style}" data-action="${actionName}" data-value="${escape(value)}">${icon(glyph)}<span>${escape(label)}</span></button>`;
}

function link(label, hash, { style = 'primary', glyph = 'arrow' } = {}) {
  return `<a class="button button-${style}" href="${hash}">${icon(glyph)}<span>${escape(label)}</span></a>`;
}

function listen(key, label = 'Послушать') {
  return `<button type="button" class="listen" data-action="listen" data-value="${key}" data-label="${label}" aria-pressed="false" aria-label="${label}">${icon('voice')}<span>${label}</span></button>`;
}

function chapterCard(id) {
  const chapter = chapters[id];
  const earned = progress.medals[id] === true;
  const run = getRun(id);
  const finished = run.node === '$result';
  const resume = run.node !== chapter.start || run.line > 0;
  const label = finished ? 'Сыграть снова' : resume ? 'Продолжить' : 'Открыть историю';
  return `
    <article class="map-card map-${id}">
      <div class="map-card-art">
        <img src="${art(chapter.cover)}" alt="" width="1440" height="960" decoding="async">
        <div class="map-pin">${icon(chapter.icon)}</div>
        ${earned ? `<span class="earned-pip">${icon('check')} Пройдено</span>` : ''}
      </div>
      <div class="map-card-copy">
        <p class="map-topic">${chapter.topic}</p>
        <h3>${chapter.title}</h3>
        <p>${chapter.description}</p>
        ${finished ? action(label, 'start', { style: 'card', value: id }) : link(label, `#play/${id}`, { style: 'card' })}
      </div>
    </article>`;
}

function atlas() {
  return `
    <div class="atlas" role="group" aria-label="Карта района">
      <img src="${art('atlas')}" alt="" width="1500" height="500">
      <span class="scene-particles" aria-hidden="true"><i></i><i></i><i></i></span>
      <a href="#play/park" class="atlas-pin atlas-park">${icon('tree')}<span>Парк</span></a>
      <a href="#play/internet" class="atlas-pin atlas-home">${icon('monitor')}<span>Дом</span></a>
      <span class="atlas-pin atlas-school">${icon('lock')}<span>Школа скоро</span></span>
    </div>`;
}

function home() {
  return `
    <section class="hero" aria-labelledby="home-title">
      <div class="hero-illustration">
        <img src="${art('title')}" alt="Лера и ёжик Шустрик на солнечной дорожке в цветущем парке" width="1440" height="960" fetchpriority="high">
      </div>
      <div class="hero-copy">
        <span class="hero-topic">${icon('compass')} Для детей 6–10 лет</span>
        <h1 id="home-title" tabindex="-1">Мир безопасных <em>приключений</em></h1>
        <p>Исследуй мир вместе с Лерой и ёжиком Шустриком. Ты решаешь, что будет дальше!</p>
        <a class="button button-primary hero-cta" href="#map">${icon('play')}<span>Начать игру</span>${icon('arrow', 'cta-arrow')}</a>
      </div>
    </section>

    <section class="map-section" id="map" aria-labelledby="map-title">
      <div class="section-heading">
        <div>
          <h2 id="map-title" tabindex="-1">Карта приключений</h2>
          <p>Выбери, куда отправимся.</p>
        </div>
        <a class="medal-counter" href="#album">${icon('ribbon')} <span>${medalCount()} из 2 значков</span></a>
      </div>
      ${route.name === 'map' ? atlas() : ''}
      <div class="map-grid">
        ${chapterIds.map(chapterCard).join('')}
        <article class="map-card map-locked">
          <div class="map-card-art">
            <img src="${art('school')}" alt="" width="1440" height="960" decoding="async">
            <div class="map-pin">${icon('school')}</div>
            <span class="earned-pip coming-pip">${icon('lock')} Скоро</span>
          </div>
          <div class="map-card-copy">
            <p class="map-topic">Школа</p>
            <h3>Дразнят одноклассника</h3>
            <p>История о том, как поддержать друга.</p>
          </div>
        </article>
      </div>
    </section>`;
}

function display(panel, hotspot) {
  if (!panel) return '';
  const style = `scene-display display-${panel.tone}`;
  const contents = `<span class="display-icon">${icon(panel.icon)}</span>
    <strong>${escape(panel.title)}</strong><span>${escape(panel.text)}</span>`;
  if (hotspot?.display) {
    return `<button type="button" class="${style} display-action" data-action="choose"
      data-value="${hotspot.choice}" aria-label="${hotspot.label}">${contents}</button>`;
  }
  return `<div class="${style}" aria-hidden="true">${contents}</div>`;
}

function stageView(stage, { speaker, mood, hotspot, animate = false, found = false } = {}) {
  return `
    <div class="scene scene-${stage.image} ${stage.effect ?? ''} ${animate ? 'scene-enter' : ''}"
      data-stage="${stage.place}" data-speaker="${speaker ?? ''}" data-detective="${found}">
      ${worldView(stage, speaker, found)}
      <div class="scene-overlay">
        <span class="scene-place">${icon('pin')} ${stage.place}</span>
        ${display(displays[stage.display], hotspot)}
        ${mood && mood !== 'calm' && speaker !== 'lera' ? `
          <div class="reaction">
            <img src="${art(`lera-${mood}`)}" alt="${moodLabels[mood]}">
          </div>` : ''}
        ${hotspot && !hotspot.display ? `
          <button type="button" class="hotspot" data-action="choose" data-value="${hotspot.choice}"
            style="--hx:${hotspot.x}%;--hy:${hotspot.y}%" title="${hotspot.label}" aria-label="${hotspot.label}">
            ${icon(hotspot.icon)}
          </button>` : ''}
      </div>
    </div>`;
}

function choiceButtons(choices, name = 'choose') {
  return `<div class="choices" data-choices>${choices.map((choice, index) => `
    <button type="button" class="choice" data-action="${name}" data-value="${index}">
      <span class="choice-icon" aria-hidden="true">${icon(choice.icon || 'arrow')}</span>
      <span>${escape(choice.label)}</span>
    </button>`).join('')}</div>`;
}

function clueBoard(run, nodeKey) {
  const done = run.found.length === correctClues.length;
  const feedback = clueFeedback || (done ? 'Все улики найдены!' : 'Выбери три детали, которые выдают обман.');
  return `
    <section class="decision" aria-labelledby="decision-title">
      <div class="decision-top">
        <h2 id="decision-title">Найди три улики</h2>
        ${listen(`${nodeKey}-choices`, 'Послушать варианты')}
      </div>
      <div class="choices clue-choices">
        ${clues.map((clue) => {
          const marked = run.found.includes(clue.id);
          return `
            <button type="button" class="choice clue ${marked ? 'clue-found' : ''}" data-action="clue"
              data-value="${clue.id}" aria-pressed="${marked}">
              <span class="choice-icon">${icon(marked ? 'check' : clue.icon)}</span>
              <span>${escape(clue.text)}${marked ? '<small>Найдено!</small>' : ''}</span>
            </button>`;
        }).join('')}
      </div>
      <div class="clue-bottom">
        <p class="clue-feedback" role="status">${escape(feedback)}</p>
        ${done ? action('Что дальше?', 'next', { glyph: 'arrow' }) : `<span class="clue-count">${run.found.length} из 3</span>`}
      </div>
    </section>`;
}

function story(id, animate) {
  const chapter = chapters[id];
  const run = getRun(id);
  if (run.node === '$result') return result(id, chapter);

  const node = chapter.nodes[run.node];
  const line = node.lines[run.line];
  const lastLine = run.line === node.lines.length - 1;
  const choosing = lastLine && node.choices;
  const investigating = lastLine && node.activity === 'clues';
  const character = characters[line.speaker];
  const portrait = line.speaker === 'lera' ? `lera-${node.mood}` : character.portrait;
  const nodeKey = `${id}-${run.node}`;
  return `
    <section class="play-page play-${id}" aria-labelledby="story-title" data-node="${run.node}" data-line="${run.line}">
      <div class="play-top">
        <div>
          <a class="back-link" href="#map">${icon('left')} Карта</a>
          <h1 id="story-title" tabindex="-1">${chapter.title}</h1>
        </div>
        ${action('Заново', 'start', { style: 'text', glyph: 'turn', value: id })}
      </div>
      <div class="storybook">
        ${stageView(stages[node.stage], {
          speaker: line.speaker, mood: node.mood, hotspot: choosing ? node.hotspot : null,
          animate, found: investigating && run.found.length > 0,
        })}
        <section class="dialogue-area">
          <div class="dialogue">
            <div class="portrait"><img src="${art(portrait)}" alt=""></div>
            <div class="dialogue-copy" aria-live="polite">
              <span class="speaker speaker-${line.speaker}">${character.name}</span>
              <p tabindex="-1" data-dialogue>${escape(line.text)}</p>
            </div>
            <div class="dialogue-tools">
              ${listen(`${nodeKey}-${run.line}`)}
              ${choosing || investigating ? '' : action(lastLine && node.complete ? 'К награде' : 'Дальше', 'next')}
            </div>
          </div>
          ${choosing ? `
            <section class="decision" aria-labelledby="decision-title">
              <div class="decision-top">
                <h2 id="decision-title">${escape(node.prompt)}</h2>
                ${listen(`${nodeKey}-choices`, 'Послушать варианты')}
              </div>
              ${choiceButtons(node.choices)}
            </section>` : ''}
          ${investigating ? clueBoard(run, nodeKey) : ''}
        </section>
      </div>
      <p id="audio-status" class="audio-status" role="status"></p>
    </section>`;
}

function medallion(id, locked = false) {
  return `
    <div class="medallion medal-${id} ${locked ? 'medal-locked' : ''}" aria-hidden="true">
      <span class="medal-ribbon"></span>
      <span class="medal-ring">${icon(locked ? 'lock' : chapters[id].badgeIcon)}</span>
    </div>`;
}

function result(id, chapter) {
  return `
    <section class="end-page" aria-labelledby="end-title" data-result="${id}">
      <a class="back-link" href="#map">${icon('left')} Карта</a>
      <div class="reward-header reward-${id}">
        <img class="reward-mascot" src="${art(id === 'internet' ? 'detective' : 'hedge')}" alt="">
        <span class="reward-spark reward-spark-one">${icon('sparkle')}</span>
        <span class="reward-spark reward-spark-two">${icon('sparkle')}</span>
        ${medallion(id)}
        <p class="reward-label">Значок получен!</p>
        <h1 id="end-title" tabindex="-1">${chapter.badge}</h1>
        <p>${chapter.skill}</p>
      </div>
      <div class="section-heading result-heading">
        <h2>Запомни три правила</h2>
        ${listen(`result-${id}`, 'Послушать правила')}
      </div>
      <div class="rules">
        ${chapter.rules.map(([glyph, title, text]) => `
          <article class="rule">
            <span class="rule-icon">${icon(glyph)}</span>
            <h3>${title}</h3>
            <p>${text}</p>
          </article>`).join('')}
      </div>
      <div class="end-actions">
        ${id === 'internet' ? link('Проверить сообщения', '#bonus', { glyph: 'search' }) : link('На карту', '#map', { glyph: 'map' })}
        ${action('Пройти ещё раз', 'start', { style: 'secondary', glyph: 'turn', value: id })}
        ${link('В альбом', '#album', { style: 'text', glyph: 'ribbon' })}
      </div>
      <p id="audio-status" class="audio-status" role="status"></p>
    </section>`;
}

function album() {
  return `
    <section class="album-page" aria-labelledby="album-title">
      <a class="back-link" href="#map">${icon('left')} Карта</a>
      <div class="album-heading">
        <span class="album-symbol">${icon('ribbon')}</span>
        <h1 id="album-title" tabindex="-1">Мои награды</h1>
        <p>${medalCount()} из 2 значков получено</p>
      </div>
      <div class="album-grid">
        ${chapterIds.map((id) => {
          const chapter = chapters[id];
          const earned = progress.medals[id] === true;
          return `<article class="album-card album-${id}">
            ${medallion(id, !earned)}
            <h2>${chapter.badge}</h2>
            <p>${earned ? chapter.skill : `Пройди «${chapter.title}», чтобы открыть значок.`}</p>
            ${earned ? action('Сыграть снова', 'start', { glyph: 'turn', style: 'secondary', value: id }) : link('Начать историю', `#play/${id}`, { style: 'secondary' })}
          </article>`;
        }).join('')}
      </div>
      ${progress.medals.internet === true ? `<div class="end-actions">${link('Проверить сообщения', '#bonus', { glyph: 'search' })}</div>` : ''}
    </section>`;
}

function bonusView() {
  if (progress.medals.internet !== true) {
    return `
      <section class="bonus-locked">
        <div class="album-heading"><span class="album-symbol">${icon('lock')}</span>
          <h1 tabindex="-1">Проверь сообщение</h1>
          <p>Заверши историю про золотого дракона, чтобы открыть это дело.</p>
          ${link('К приключению', '#play/internet')}
        </div>
      </section>`;
  }

  const exercise = bonus[practice.index];
  const answered = practice.answer !== null;
  return `
    <section class="play-page play-internet bonus-page" aria-labelledby="bonus-title">
      <div class="play-top">
        <div><a class="back-link" href="#album">${icon('left')} Альбом</a>
          <h1 id="bonus-title" tabindex="-1">Проверь сообщение</h1>
        </div>
        ${exercise ? `<span class="medal-counter">${practice.index + 1} из ${bonus.length}</span>` : ''}
      </div>
      ${exercise ? `
        <div class="storybook">
          ${stageView(stages.bonus, { animate: true, speaker: 'hedge' })}
          <section class="dialogue-area bonus-exercise">
            <div class="decision-top">
              <h2>${answered ? 'Подсказка Шустрика' : 'Новое сообщение'}</h2>
              ${listen(answered ? `bonus-${practice.index}-${practice.answer}` : `bonus-${practice.index}`)}
            </div>
            <p class="bonus-message" data-dialogue tabindex="-1">${escape(answered ? exercise.answers[practice.answer].note : exercise.message)}</p>
            ${answered ? action(practice.index === bonus.length - 1 ? 'Завершить дело' : 'Следующее сообщение', 'bonus-next') : `
              <h3>${exercise.question}</h3>
              ${choiceButtons(exercise.answers.map(({ text }) => ({ label: text, icon: 'search' })), 'bonus-answer')}`}
          </section>
        </div>` : `
        <div class="reward-header reward-internet bonus-finish">
          <img class="reward-mascot" src="${art('detective')}" alt="">
          ${medallion('internet')}
          <h2 tabindex="-1" data-dialogue>Дело раскрыто!</h2>
          <p>Ты знаешь, как проверить сообщение и оставить пароль в секрете.</p>
          <div class="end-actions">
            ${link('В альбом', '#album', { glyph: 'ribbon' })}
            ${action('Попробовать снова', 'bonus-reset', { style: 'secondary', glyph: 'turn' })}
          </div>
        </div>`}
      <p id="audio-status" class="audio-status" role="status"></p>
    </section>`;
}

function renderStory(id, animate) {
  const view = story(id, animate);
  const current = !animate && app.querySelector(`.play-${id}[data-node]`);
  if (!current) {
    app.innerHTML = view;
    return;
  }

  const template = document.createElement('template');
  template.innerHTML = view;
  const next = template.content.querySelector('[data-node]');
  const scene = current.querySelector('.scene');
  const nextScene = next?.querySelector('.scene');
  if (current.dataset.node !== next?.dataset.node || scene.dataset.detective !== nextScene?.dataset.detective) {
    app.replaceChildren(template.content);
    return;
  }

  // Keep the world mounted across lines so a walk or the background wind never starts over.
  current.dataset.line = next.dataset.line;
  scene.dataset.speaker = nextScene.dataset.speaker;
  for (const actor of scene.querySelectorAll('[data-role]')) {
    actor.classList.toggle('is-talking', actor.dataset.role === scene.dataset.speaker);
  }
  for (const selector of ['.scene-overlay', '.dialogue-area', '#audio-status']) {
    current.querySelector(selector).replaceWith(next.querySelector(selector));
  }
}

function render(focus = '', animate = false) {
  if (route.name === 'story') renderStory(route.id, animate);
  else if (route.name === 'album') app.innerHTML = album();
  else if (route.name === 'bonus') app.innerHTML = bonusView();
  else app.innerHTML = home();

  for (const [nav, name] of [[mapLink, 'map'], [albumLink, 'album']]) {
    if (route.name === name) nav.setAttribute('aria-current', 'page');
    else nav.removeAttribute('aria-current');
  }

  if (focus) {
    const selector = route.name === 'map' ? '#map-title' : focus === 'dialogue' ? '[data-dialogue]' : 'h1';
    (app.querySelector(selector) ?? app.querySelector('h1'))?.focus({ preventScroll: true });
  }
}

function start(id) {
  if (!Object.hasOwn(chapters, id)) return;
  progress.runs[id] = newRun(id);
  saveProgress();
  navigate(`#play/${id}`);
}

function refreshStory(id, run, animate = false) {
  stopAudio();
  progress.runs[id] = run;
  saveProgress();
  render('dialogue', animate);
  const scene = app.querySelector('.scene');
  if (animate && scene?.getBoundingClientRect().top < 0) {
    scene.scrollIntoView({ block: 'start' });
  }
  narrateDialogue();
}

function moveTo(id, run, target) {
  clueFeedback = '';
  refreshStory(id, { ...run, node: target, line: 0 }, true);
}

function changeStory(actionName, value) {
  const { id } = route;
  const run = getRun(id);
  const node = chapters[id].nodes[run.node];
  if (!node) return;
  const lastLine = run.line === node.lines.length - 1;

  if (actionName === 'next') {
    if (!lastLine) {
      refreshStory(id, { ...run, line: run.line + 1 });
    } else if (node.complete) {
      progress.medals[id] = true;
      moveTo(id, run, '$result');
      window.scrollTo(0, 0);
    } else if (node.next && (!node.activity || run.found.length === correctClues.length)) {
      moveTo(id, run, node.next);
    }
  }

  if (actionName === 'choose' && lastLine && node.choices) {
    const choice = node.choices[Number(value)];
    if (choice) moveTo(id, run, choice.to);
  }

  if (actionName === 'clue' && lastLine && node.activity === 'clues') {
    const clue = clues.find((candidate) => candidate.id === value);
    if (!clue) return;
    clueFeedback = clue.hint;
    const found = !clue.signal || run.found.includes(value) ? run.found : [...run.found, value];
    stopAudio();
    progress.runs[id] = { ...run, found };
    saveProgress();
    render();
    const feedback = app.querySelector('.clue-feedback');
    if (feedback) {
      feedback.setAttribute('tabindex', '-1');
      feedback.focus({ preventScroll: true });
    }
  }
}

function resetListen(button) {
  button.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-label', button.dataset.label);
  button.innerHTML = `${icon('voice')}<span>${button.dataset.label}</span>`;
}

function stopAudio() {
  if (!playing) return;
  const entry = playing;
  playing = null;
  entry.audio.pause();
  resetListen(entry.button);
}

function narrateDialogue() {
  const button = app.querySelector('.dialogue-tools [data-action="listen"]');
  if (button) playAudio(button, true);
}

async function playAudio(button, automatic = false) {
  const alreadyPlaying = playing?.button === button;
  stopAudio();
  if (alreadyPlaying) return;
  const audio = new Audio(`assets/audio/${button.dataset.value}.mp3?v=2`);
  const entry = { audio, button };
  playing = entry;
  button.innerHTML = `${icon('stop')}<span>Стоп</span>`;
  button.setAttribute('aria-pressed', 'true');
  button.setAttribute('aria-label', 'Остановить озвучку');
  const feedback = app.querySelector('#audio-status');
  if (feedback) feedback.textContent = '';
  audio.addEventListener('ended', () => {
    if (playing === entry) stopAudio();
  }, { once: true });
  try {
    await audio.play();
  } catch (error) {
    if (playing === entry) {
      stopAudio();
      if (feedback) {
        feedback.textContent = automatic && error.name === 'NotAllowedError'
          ? 'Нажми «Послушать», чтобы услышать реплику.'
          : 'Не удалось включить озвучку. Попробуй ещё раз.';
      }
    }
  }
}

function changeBonus(actionName, value) {
  if (progress.medals.internet !== true) return;
  const exercise = bonus[practice.index];
  if (actionName === 'bonus-answer' && practice.answer === null && exercise?.answers[Number(value)]) {
    practice.answer = Number(value);
  } else if (actionName === 'bonus-next' && practice.answer !== null) {
    practice = { index: practice.index + 1, answer: null };
  } else if (actionName === 'bonus-reset') {
    practice = { index: 0, answer: null };
  } else {
    return;
  }
  stopAudio();
  render('dialogue');
}

app.addEventListener('click', (event) => {
  const storyLink = event.target.closest('a[href^="#play/"]');
  if (storyLink && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    navigate(storyLink.hash);
    return;
  }

  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action: actionName, value } = button.dataset;
  if (actionName === 'listen') {
    playAudio(button);
  } else if (actionName === 'start') {
    start(value);
  } else if (route.name === 'story') {
    changeStory(actionName, value);
  } else if (route.name === 'bonus') {
    changeBonus(actionName, value);
  }
});

document.querySelector('.skip-link').addEventListener('click', (event) => {
  event.preventDefault();
  document.querySelector('#content').focus();
});
window.addEventListener('hashchange', () => enterRoute(true));
enterRoute();
