import { categories, coverOptions } from './catalog.js';
import { topicPicker } from './catalog-view.js';
import { canRefund, hasAccess } from './demo.js';
import { paymentsTable } from './account-view.js';
import { backLink, button, dateLabel, escape, icon } from './ui.js';

const statuses = { published: 'Опубликована', draft: 'Черновик', archived: 'Снята с публикации' };

const selection = (value, label, active) =>
  `<option value="${escape(value)}" ${value === active ? 'selected' : ''}>${escape(label)}</option>`;

export function editorGate() {
  return `<section class="page-section narrow"><div class="surface account-panel">
    <span class="round-icon mint">${icon('grid', 26)}</span>
    <h1 data-focus>Демо-редактор</h1>
    <p class="lead">Проверьте карточки игр, темы и состояния тестовых платежей. Изменения каталога видны в этом браузере.</p>
    ${button('Открыть редактор', { action: 'editor-enter', after: 'arrowRight' })}
  </div></section>`;
}

function formView(game, topics) {
  const title = game ? 'Редактировать игру' : 'Новая игра с карточками';
  return `
    <form class="surface editor-card editor-form" id="edit-game">
      <input type="hidden" name="id" value="${escape(game?.id)}">
      <div class="page-head"><h2>${title}</h2>${game ? `<span class="order-state">${statuses[game.status] ?? ''}</span>` : ''}</div>
      <label class="field"><span>Название игры</span><input name="title" maxlength="80" required value="${escape(game?.title)}"></label>
      <label class="field"><span>Описание для каталога</span><textarea name="description" rows="2" maxlength="200" required>${escape(game?.description)}</textarea></label>
      <label class="field"><span>Как играть</span><textarea name="instructions" rows="3" maxlength="900" required>${escape(game?.instructions)}</textarea></label>
      <div class="editor-form-grid age-fields">
        <label class="field"><span>Возраст от</span><input type="number" name="min" min="3" max="17" step="1" value="${game?.ages[0] ?? 6}" required></label>
        <label class="field"><span>Возраст до</span><input type="number" name="max" min="3" max="17" step="1" value="${game?.ages[1] ?? 9}" required></label>
        <label class="field"><span>Минут на игру</span><input type="number" name="minutes" min="1" max="120" step="1" value="${game?.minutes ?? 5}" required></label>
      </div>
      <div class="editor-form-grid">
        <label class="field"><span>Формат участия</span><input name="players" maxlength="45" required value="${escape(game?.players ?? 'От 2 игроков')}"></label>
        <label class="field"><span>Доступ</span><select name="access">
          ${selection('free', 'Открытая', game?.access)}${selection('premium', 'По подписке', game?.access)}
        </select></label>
        <label class="field"><span>Обложка</span><select name="image">${coverOptions.map(([value, name]) => selection(value, name, game?.image ?? coverOptions[4][0])).join('')}</select></label>
        <div class="field"><span>Тематика</span>${topicPicker(topics, game?.topics)}</div>
      </div>
      <label class="check-option agreement"><input type="checkbox" name="adult" ${game?.adult ? 'checked' : ''}><span>Для игры нужен взрослый</span></label>
      ${!game || game.kind === 'cards'
        ? `<label class="field"><span>Карточки · по одной на строку</span>
            <textarea name="cards" rows="4" maxlength="5000" required>${escape(game?.cards?.join('\n'))}</textarea></label>
          <label class="check-option agreement"><input type="checkbox" name="private-cards" ${game?.privateCards ? 'checked' : ''}><span>Скрывать задание до открытия карточки</span></label>`
        : ''}
      <p class="form-error" id="editor-error" role="alert"></p>
      <div class="actions">
        <button type="submit" class="btn btn-primary" name="operation" value="publish">${icon('checkMark')} Опубликовать</button>
        <button type="submit" class="btn btn-secondary" name="operation" value="draft">Сохранить черновик</button>
        <button type="submit" class="btn btn-plain" name="operation" value="preview">Предпросмотр</button>
        ${game?.status === 'published' ? button('Снять с публикации', { action: 'archive-game', style: 'plain', attrs: `data-id="${game.id}"` }) : ''}
      </div>
    </form>`;
}

export function editorView(entries, selected, topics, state, account, notice) {
  const orders = state.accounts.flatMap(item => item.orders.map(order => ({ ...order, email: item.email }))).sort((a, b) => b.created - a.created);
  return `
    <section class="page-section editor-page">
      ${backLink('К каталогу')}
      <div class="page-head"><h1 data-focus>Демо-редактор</h1>
        ${button('Закрыть редактор', { action: 'editor-exit', style: 'secondary' })}</div>
      <p class="lead">Публикации и тестовые операции сохраняются в текущем браузере.</p>
      ${notice ? `<p class="status-banner" role="status">${escape(notice)}</p>` : ''}
      <div class="editor-layout">
        <div class="editor-sidebar surface">
          <h2>Игры</h2>
          ${button('Добавить игру', { href: '#editor?game=new', style: 'secondary', glyph: 'cards' })}
          <nav aria-label="Список игр редактора">
            ${entries.map(game => `<a href="#editor?game=${game.id}" ${selected?.id === game.id ? 'aria-current="true"' : ''}>
              <strong>${escape(game.title)}</strong><small>${statuses[game.status] ?? ''}</small>
            </a>`).join('')}
          </nav>
        </div>
        ${formView(selected, topics)}
      </div>
      <section class="surface editor-card">
        <h2>Добавить тему</h2>
        <form class="editor-topic-form" id="edit-topic">
          <label class="field"><span>Категория</span><select name="category">${categories.map(item => selection(item.id, item.name)).join('')}</select></label>
          <label class="field"><span>Название темы</span><input name="name" maxlength="50" required></label>
          <button type="submit" class="btn btn-secondary">Добавить тему</button>
        </form>
        <p class="form-error" id="topic-error" role="alert"></p>
      </section>
      <section class="surface editor-card">
        <h2>Тестовые платежи</h2>
        ${paymentsTable(orders, true)}
        ${hasAccess(account) ? `<div class="actions editor-pay-actions">
          ${account.plan.renew ? button('Сымитировать продление', { action: 'simulate-renew', style: 'secondary' }) : ''}
          ${account.plan.renew ? button('Сымитировать отказ продления', { action: 'simulate-renew-fail', style: 'light' }) : ''}
          ${button('Сымитировать истечение', { action: 'simulate-expiry', style: 'light' })}
          ${canRefund(account) ? button('Сымитировать возврат', { action: 'simulate-refund', style: 'light' }) : ''}
        </div>` : ''}
      </section>
      ${state.audit.length ? `<section class="surface editor-card">
        <h2>Публикации в этом браузере</h2>
        <ul class="audit-log">${state.audit.slice(0, 8).map(item => `<li><strong>${escape(item.text)}</strong>
          <span>${dateLabel(item.date)} · ${escape(item.author)}</span></li>`).join('')}</ul>
      </section>` : ''}
    </section>`;
}
