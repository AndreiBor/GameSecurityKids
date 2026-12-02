import { DEMO_AMOUNT, hasAccess, validLogin } from './demo.js';
import { backLink, button, dateLabel, escape, icon } from './ui.js';

export const orderLabels = { pending: 'Ожидает подтверждения', succeeded: 'Оплачен', failed: 'Отклонён', refunded: 'Возврат подтверждён' };

function centerPanel({ title, glyph, intro, body, notice, back = '#catalog' }) {
  return `<section class="page-section narrow account-flow">
    ${backLink('Назад', back)}
    <div class="surface account-panel">
      <span class="round-icon mint">${icon(glyph, 27)}</span>
      <h1 data-focus>${escape(title)}</h1>
      <p class="lead">${escape(intro)}</p>
      ${notice ? `<p class="status-banner" role="status">${escape(notice)}</p>` : ''}
      ${body}
    </div>
  </section>`;
}

export function signinView(login, next, notice) {
  const pending = login?.expires > Date.now();
  return centerPanel({
    title: 'Вход для взрослых', glyph: 'mail',
    intro: 'Введите email, чтобы получить одноразовую ссылку. Для прототипа можно использовать parent@example.test.',
    body: `
      <form class="stack-form" id="request-login">
        <input type="hidden" name="next" value="${escape(next)}">
        <label class="field"><span>Электронная почта</span>
          <input type="email" name="email" placeholder="parent@example.test" autocomplete="email" maxlength="254"
            required value="${pending ? escape(login.email) : ''}"></label>
        <button type="submit" class="btn btn-primary">${icon('mail')} Получить ссылку</button>
      </form>
      ${pending ? `<div class="demo-mail"><h2>Письмо в демо-ящике</h2>
        <p>Получатель ${escape(login.email)}. Ссылка действует 15 минут.</p>
        ${button('Открыть письмо', { href: `#confirm?token=${encodeURIComponent(login.token)}`, style: 'secondary', after: 'arrowRight' })}</div>`
        : '<p class="fineprint">В прототипе письмо появится на этой странице.</p>'}`,
    notice,
  });
}

export function confirmView(login, token, existing, notice) {
  if (!validLogin(login, token)) {
    return centerPanel({
      title: 'Ссылка недоступна', glyph: 'clock',
      intro: 'Срок ссылки истёк или она уже использована. Запросите новую ссылку, чтобы войти.',
      body: button('Запросить ссылку', { href: '#signin', glyph: 'mail' }),
      notice,
    });
  }
  return centerPanel({
    title: 'Подтвердите вход', glyph: 'mail',
    intro: `Демо-письмо для ${login.email}`,
    body: `
      <form class="stack-form" id="confirm-login">
        <input type="hidden" name="token" value="${escape(token)}">
        ${existing ? '' : `<label class="check-option agreement">
          <input type="checkbox" name="adult" required><span>Подтверждаю, что создаю демонстрационный аккаунт как взрослый.</span>
        </label>`}
        <button type="submit" class="btn btn-primary">${icon('checkMark')} ${existing ? 'Подтвердить вход' : 'Создать аккаунт'}</button>
      </form>`,
    notice,
    back: '#signin',
  });
}

export function subscriptionView(account, game) {
  const target = game ? `#checkout?game=${game.id}` : '#checkout';
  const subscribed = hasAccess(account);
  return `
    <section class="page-section subscription-page">
      ${backLink(game ? 'К описанию игры' : 'К каталогу', game ? `#game/${game.id}` : '#catalog')}
      <div class="subscription-layout">
        <div class="subscription-copy">
          <span class="round-icon peach">${icon('star', 29)}</span>
          <h1 data-focus>Подписка на игры</h1>
          <p class="lead">${game ? `Игра «${escape(game.title)}» входит в каталог по подписке.`
            : 'Доступ к дополнительным играм для самостоятельных занятий и семейных вечеров.'}</p>
          <ul class="check-list">
            <li>${icon('checkMark')} Все опубликованные игры с отметкой «По подписке»</li>
            <li>${icon('checkMark')} Доступ на один календарный месяц</li>
            <li>${icon('checkMark')} Управление продлением в личном кабинете</li>
          </ul>
        </div>
        <div class="surface plan-card">
          <span class="subject">Демонстрационный тариф</span>
          <h2>Доступ на месяц</h2>
          <p class="price">${DEMO_AMOUNT} <span>тестовая единица</span></p>
          <p>Тестовая оплата проходит в браузере без карты и списания денег.</p>
          ${subscribed
            ? button(game ? 'К игре' : 'Личный кабинет', { href: game ? `#game/${game.id}` : '#account', after: 'arrowRight' })
            : button(account ? 'Перейти к тестовой оплате' : 'Войти и оформить', {
                href: account ? target : `#signin?next=${encodeURIComponent(target)}`,
                after: 'arrowRight',
              })}
        </div>
      </div>
    </section>`;
}

export function checkoutView(account, game, notice) {
  const pending = account.orders.find(order => order.status === 'pending');
  const latest = account.orders[0];
  const target = game ? `#game/${game.id}` : '#account';
  let body;
  if (hasAccess(account)) {
    body = `<div class="status-banner">Доступ активен до ${dateLabel(account.plan.until)}.</div>
      ${button(game ? 'Открыть игру' : 'В личный кабинет', { href: target, glyph: 'checkMark' })}`;
  } else if (pending) {
    body = `
      <div class="status-banner" role="status">Заказ создан. Ожидается результат тестовой оплаты.</div>
      <div class="actions">
        ${button('Подтвердить тестовый платёж', { action: 'pay-success', glyph: 'checkMark' })}
        ${button('Смоделировать отказ', { action: 'pay-fail', style: 'light' })}
      </div>`;
  } else {
    body = `
      ${latest?.status === 'failed' ? '<p class="status-banner" role="status">Тестовый платёж отклонён. Можно повторить оформление.</p>' : ''}
      <form id="begin-order" class="stack-form">
        <label class="check-option agreement"><input type="checkbox" name="renew"><span>
          Согласен на автопродление в демо-режиме. Продление можно отключить в кабинете.
        </span></label>
        <button type="submit" class="btn btn-primary">${icon('arrowRight')} Создать тестовый заказ</button>
      </form>`;
  }
  return centerPanel({
    title: 'Тестовая оплата', glyph: 'lock',
    intro: 'Доступ на один календарный месяц за одну тестовую единицу. Все действия имитируются в браузере.',
    body,
    notice,
    back: game ? `#subscription?game=${game.id}` : '#subscription',
  });
}

export function paymentsTable(orders, showAccount = false) {
  if (!orders.length) return '<p class="muted">Платежей пока нет.</p>';
  return `
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr>${showAccount ? '<th scope="col">Аккаунт</th>' : ''}<th scope="col">Дата</th><th scope="col">Сумма</th><th scope="col">Статус</th></tr></thead>
        <tbody>${orders.map(order => `<tr>
          ${showAccount ? `<td>${escape(order.email)}</td>` : ''}
          <td>${dateLabel(order.created)}</td><td>${order.amount} тест. ед.</td>
          <td><span class="order-state ${order.status === 'succeeded' ? 'positive' : ''}">${orderLabels[order.status] ?? '—'}</span></td>
        </tr>`).join('')}</tbody>
      </table>
    </div>`;
}

export function accountView(account, notice, deletePending) {
  const active = hasAccess(account);
  return `<section class="page-section account-page">
    ${backLink('К каталогу')}
    <div class="page-head"><h1 data-focus>Личный кабинет</h1>
      ${button('Выйти', { action: 'logout', style: 'secondary' })}</div>
    <p class="lead account-email">${icon('mail')} ${escape(account.email)}</p>
    ${notice ? `<p class="status-banner" role="status">${escape(notice)}</p>` : ''}
    <div class="account-grid">
      <section class="surface account-block">
        <span class="round-icon mint">${icon('star', 24)}</span>
        <h2>Подписка</h2>
        <p><strong>${active ? 'Доступ активен' : account.plan ? 'Доступ завершён' : 'Доступ по подписке выключен'}</strong></p>
        ${active ? `
          <p>${account.plan.renew ? 'Следующее продление' : 'Оплаченный доступ до'} ${dateLabel(account.plan.until)}.</p>
          ${button(account.plan.renew ? 'Отключить автопродление' : 'Включить автопродление', {
            action: 'toggle-renewal', style: 'secondary',
          })}
        ` : button('Оформить подписку', { href: '#subscription', glyph: 'lock' })}
      </section>
      <section class="surface account-block">
        <h2>История платежей</h2>${paymentsTable(account.orders)}
      </section>
    </div>
    <section class="surface account-block account-data">
      <h2>Данные аккаунта</h2>
      <p>Этот демонстрационный аккаунт хранится в текущем браузере.</p>
      ${deletePending ? `<div class="status-banner" role="status">Удалить этот аккаунт вместе с его тестовыми платежами?</div>
        <div class="actions">${button('Подтвердить удаление', { action: 'delete-confirm', style: 'danger' })}
        ${button('Отмена', { action: 'delete-cancel', style: 'secondary' })}</div>`
        : button('Удалить демо-аккаунт', { action: 'delete-request', style: 'light' })}
    </section>
  </section>`;
}
