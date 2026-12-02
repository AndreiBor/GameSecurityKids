import { backLink, button, escape, icon } from './ui.js';

const rounds = {
  letters: [
    ['МАК', ['А', 'М', 'К'], 1], ['ЛИСА', ['С', 'И', 'Л'], 2],
    ['ДОМ', ['Д', 'О', 'Т'], 0], ['РЫБА', ['Ы', 'Р', 'Б'], 1], ['КОТ', ['Т', 'О', 'К'], 2],
  ].map(([word, options, correct]) => ({
    visual: word, prompt: 'С какой буквы начинается это слово?', options, correct,
    explanation: `Слово «${word.toLowerCase()}» начинается с буквы «${word[0]}».`,
  })),
  syllables: [
    ['МА', 'мама', ['РА', 'МА', 'НА'], 1], ['ЛИ', 'лиса', ['СА', 'НА', 'РА'], 0],
    ['ЛУ', 'луна', ['ША', 'ПА', 'НА'], 2], ['РЫ', 'рыба', ['ЛА', 'БА', 'СА'], 1], ['СО', 'сова', ['ВА', 'НА', 'МА'], 0],
  ].map(([part, word, options, correct]) => ({
    visual: `${part} + …`, prompt: `Выберите второй слог для слова «${word}».`,
    options, correct, explanation: `${part} + ${options[correct]} = ${word.toUpperCase()}.`,
  })),
  counting: [3, 1, 5, 2, 4].map(count => {
    const options = count === 1 ? ['2', '1', '3'] : count === 5 ? ['5', '3', '4'] : [String(count - 1), String(count + 1), String(count)];
    return {
      visual: { apples: count }, prompt: 'Сколько яблок на экране?', options, correct: options.indexOf(String(count)),
      explanation: [
        'Здесь одно яблоко.', 'Здесь два яблока.', 'Здесь три яблока.', 'Здесь четыре яблока.', 'Здесь пять яблок.',
      ][count - 1],
    };
  }),
  directions: ['right', 'left', 'left', 'right', 'left'].map((side, index) => {
    const [glyph, name] = [['leaf', 'листок'], ['star', 'звезда'], ['gift', 'подарок']][index % 3];
    return {
      visual: { side, glyph, name }, prompt: `С какой стороны от белки ${name}?`,
      options: ['Слева', 'Справа'], correct: side === 'left' ? 0 : 1,
      explanation: `Предмет находится ${side === 'left' ? 'слева' : 'справа'} от белки.`,
    };
  }),
};

export function playable(game) {
  return game.kind === 'adventure' || (game.kind === 'cards' && game.cards?.length > 0) || Boolean(rounds[game.id]);
}

export const initialRun = () => ({ step: 0, selection: null, revealed: false, complete: false });

function deckFor(game) {
  return game.kind === 'cards' ? game.cards : rounds[game.id];
}

export function updateRun(game, run, action, value) {
  const deck = deckFor(game);
  if (action === 'reset') return initialRun();
  if (run.complete) return run;
  const item = deck[run.step];
  if (action === 'pick' && game.kind === 'quiz' && item.options[value] && run.selection !== item.correct) {
    return { ...run, selection: value };
  }
  if (action === 'reveal' && game.privateCards) return { ...run, revealed: true };

  if (action === 'next' && (game.kind === 'cards' ? !game.privateCards || run.revealed : run.selection === item.correct)) {
    if (run.step === deck.length - 1) return { ...run, complete: true };
    return { ...initialRun(), step: run.step + 1 };
  }
  return run;
}

function visual(item, game) {
  if (typeof item.visual === 'string') return `<div class="word-display">${escape(item.visual)}</div>`;
  if (item.visual.apples) {
    return `<div class="fruit-row">${Array.from({ length: item.visual.apples }, () => '<span class="apple" role="img" aria-label="Яблоко"></span>').join('')}</div>`;
  }
  const { side, glyph, name } = item.visual;
  const object = `<span class="direction-token" role="img" aria-label="${name}">${icon(glyph, 37)}</span>`;
  return `<div class="direction-row"><div>${side === 'left' ? object : ''}</div>
    <img src="${escape(game.image)}" width="115" height="115" alt="Белка">
    <div>${side === 'right' ? object : ''}</div></div>`;
}

export function playView(game, run, back = `#game/${game.id}`) {
  const deck = deckFor(game);
  const cardGame = game.kind === 'cards';
  const unit = cardGame ? 'Карточка' : 'Задание';
  const goBack = backLink(back.startsWith('#editor') ? 'В редактор' : 'К описанию игры', back);

  let activity;
  if (run.complete) {
    activity = `
      <div class="activity-done">
        <span class="round-icon mint">${icon('star', 30)}</span>
        <h2 tabindex="-1" data-run-focus>${cardGame ? 'Все карточки сыграны!' : 'Все задания выполнены!'}</h2>
        <div class="actions centered">
          ${button('Играть ещё', { action: 'mini-reset', glyph: 'turn' })}
          ${button('Вернуться в каталог', { href: '#catalog', style: 'secondary' })}
        </div>
      </div>`;
  } else if (cardGame) {
    const hidden = game.privateCards && !run.revealed;
    activity = `
      <div class="prompt-card ${hidden ? 'covered' : ''}">
        <span class="round-icon ${game.tone}">${icon('cards', 28)}</span>
        <h2 tabindex="-1" data-run-focus>${hidden ? 'Покажите карточку только ведущему' : escape(deck[run.step])}</h2>
      </div>
      <div class="actions centered">
        ${hidden ? button('Открыть карточку', { action: 'mini-reveal', glyph: 'cards' })
          : button(run.step + 1 === deck.length ? 'Завершить игру' : 'Следующая карточка', { action: 'mini-next', after: 'arrowRight' })}
      </div>`;
  } else {
    const item = deck[run.step];
    const correct = run.selection === item.correct;
    activity = `
      <h2 class="activity-question" tabindex="-1" data-run-focus>${escape(item.prompt)}</h2>
      ${visual(item, game)}
      <div class="activity-options">${item.options.map((value, index) => `
        <button type="button" class="option ${run.selection === index ? (correct ? 'right-answer' : 'wrong-answer') : ''}"
          data-action="mini-pick" data-index="${index}" ${correct ? 'disabled' : ''}>${escape(value)}</button>`).join('')}</div>
      <div class="activity-feedback" role="status">${run.selection === null ? ''
        : correct ? `${icon('checkMark')} ${escape(item.explanation)}` : 'Попробуйте ещё раз.'}</div>
      ${correct ? `<div class="actions centered">${button(run.step + 1 === deck.length ? 'Завершить игру' : 'Дальше', { action: 'mini-next', after: 'arrowRight' })}</div>` : ''}`;
  }
  return `<section class="page-section narrow mini-page">
    ${goBack}
    <div class="activity surface">
      <div class="activity-head"><h1 data-focus>${escape(game.title)}</h1>${run.complete ? '' : `<span>${unit} ${run.step + 1} из ${deck.length}</span>`}</div>
      ${activity}
    </div>
  </section>`;
}
