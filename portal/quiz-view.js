import { answers, catalogUrl, nextQuestion, recommendations } from './catalog.js';
import { ageOptions, gameCard, topicPicker } from './catalog-view.js';
import { backLink, button, escape, icon } from './ui.js';

export function quizView(quiz, topics) {
  const skill = quiz?.age ? nextQuestion(quiz, topics) : null;
  if (!quiz?.age) {
    return `
      <section class="page-section narrow">
        ${backLink('К каталогу')}
        <div class="surface quiz-panel">
          <span class="round-icon mint">${icon('sparkle', 28)}</span>
          <h1 data-focus>Подобрать игру</h1>
          <p class="lead">Укажите возраст ребёнка и интересующие темы. Ответы на короткие вопросы помогут подобрать игры для практики.</p>
          <form id="quiz-setup" class="stack-form">
            <label class="field"><span>Возраст ребёнка</span><span class="select-frame">${icon('calendar')}<select name="age" required>
              <option value="">Выберите возраст</option>
              ${ageOptions(quiz?.age ? String(quiz.age) : '')}
            </select>${icon('chevron')}</span></label>
            <div class="field"><span>Интересующие темы</span>${topicPicker(topics, quiz?.topics)}</div>
            <button type="submit" class="btn btn-primary">${icon('arrowRight')} Начать подбор</button>
          </form>
        </div>
      </section>`;
  }
  if (!skill) return '';
  const count = Object.keys(quiz.answers).length;
  return `
    <section class="page-section narrow">
      ${backLink('К каталогу')}
      <div class="surface quiz-panel">
        <div class="question-header"><span class="round-icon lilac">${icon('sparkle', 26)}</span><span>Вопрос ${count + 1}</span></div>
        <h1 tabindex="-1" data-focus>${escape(skill.question)}</h1>
        <div class="answer-grid">
          ${answers.map(([value, name], index) => `<button class="answer-btn" type="button" data-action="quiz-answer"
            data-answer="${value}" data-skill="${skill.id}">
            <span class="answer-icon">${icon(['checkMark', 'people', 'clock', 'search'][index], 19)}</span>
            <span>${name}</span>${icon('arrowRight', 18)}
          </button>`).join('')}
        </div>
        ${button('Начать заново', { action: 'quiz-reset', style: 'plain', glyph: 'turn' })}
      </div>
    </section>`;
}

export function resultsView(quiz, entries, topics) {
  const games = recommendations(entries, quiz, topics);
  return `
    <section class="page-section recommendation-page">
      ${backLink('К каталогу', catalogUrl({ age: String(quiz.age) }))}
      <div class="result-head">
        <span class="round-icon mint">${icon('sparkle', 28)}</span>
        <h1 data-focus>Игры для ребёнка</h1>
        <p class="lead">${games.length ? 'Выбор основан на возрасте, выбранных темах и ваших ответах.' : 'Среди опубликованных игр пока нет подходящих вариантов.'}</p>
        <div class="actions centered">
          ${button('Пройти заново', { action: 'quiz-reset', style: 'secondary', glyph: 'turn' })}
          ${button('Каталог по возрасту', { href: catalogUrl({ age: String(quiz.age) }), style: 'plain', after: 'arrowRight' })}
        </div>
      </div>
      ${games.length ? `<div class="game-grid">${games.map(({ game, reason }) => gameCard(game, topics, reason)).join('')}</div>` : ''}
    </section>`;
}
