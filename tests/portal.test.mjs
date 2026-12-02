import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import {
  allGames, catalogUrl, filterGames, firstGame, filtersFrom, nextQuestion, recommendations, topicsFor,
} from '../portal/catalog.js';
import {
  accountFor, addMonth, beginOrder, confirmLogin, expireDemoPlan, hasAccess, newLogin, refund, returnPath, settleOrder, validLogin,
} from '../portal/demo.js';
import { initialRun, playable, updateRun } from '../portal/play.js';

const topics = topicsFor();
const games = allGames();

test('The catalog combines age, topics, category and access and round-trips the URL', () => {
  const values = { age: '5-6', topics: ['reading'], category: 'learning', access: '' };
  const query = catalogUrl(values).split('?')[1];
  assert.deepEqual(filtersFrom(new URLSearchParams(query), topics), values);
  assert.deepEqual(filterGames(games, values, topics).map(game => game.id), ['letters', 'syllables']);
  assert.deepEqual(filterGames(games, { ...values, access: 'premium' }, topics).map(game => game.id), ['syllables']);
  assert.deepEqual(filterGames(games, { ...values, age: '8' }, topics), []);
  assert.deepEqual(filterGames(games, { age: '6', topics: ['behavior', 'digital'] }, topics).map(game => game.id), [firstGame]);
  assert.deepEqual(filterGames(games, { age: '6', topics: ['general'] }, topics).map(game => game.id), ['directions']);
  assert.deepEqual(filterGames(games, { topics: ['physics'] }, topics), []);
});

test('Draft and archived games are excluded and a game can be republished', () => {
  const game = games.find(item => item.id === firstGame);
  for (const status of ['draft', 'archived']) {
    assert.equal(filterGames(allGames([{ ...game, status }]), {}, topics).some(item => item.id === game.id), false);
  }
  assert.equal(filterGames(allGames([{ ...game, status: 'published' }]), {}, topics).filter(item => item.id === game.id).length, 1);
});

test('The questionnaire adapts to answers and does not infer a missing prerequisite', () => {
  const quiz = { age: 5, topics: ['reading'], answers: {} };
  assert.equal(nextQuestion(quiz, topics).id, 'letters');
  quiz.answers.letters = 'unknown';
  assert.equal(nextQuestion(quiz, topics), undefined);
  assert.deepEqual(recommendations(games, quiz, topics).map(item => item.game.id), ['letters']);
  quiz.answers.letters = 'independent';
  assert.equal(nextQuestion(quiz, topics).id, 'syllables');
  quiz.answers.syllables = 'not-yet';
  const results = recommendations(games, quiz, topics);
  assert.deepEqual(results.map(item => item.game.id), ['syllables', 'letters']);
  assert.match(results[0].reason, /слоги/);
});

test('Demo confirmation is single-use, expires and only redirects inside the portal', () => {
  const state = { accounts: [], email: '' };
  const start = Date.UTC(2026, 11, 2);
  const target = '#checkout?game=syllables';
  const login = newLogin('parent@example.test', target, start);
  const tab = { login };
  assert.equal(returnPath('https://example.test/'), '#account');
  assert.equal(validLogin(login, login.token, login.expires), false);
  assert.equal(confirmLogin(state, tab, 'invalid', true, start), null);
  assert.equal(confirmLogin(state, tab, login.token, false, start), null);
  assert.equal(confirmLogin(state, tab, login.token, true, start), target);
  assert.ok(accountFor(state));
  assert.equal(confirmLogin(state, tab, login.token, true, start), null);
  tab.login = newLogin(login.email, '#account', start + 500);
  assert.equal(confirmLogin(state, tab, tab.login.token, false, start + 501), '#account');
  assert.equal(state.accounts.length, 1);
});

test('Orders are idempotent and access lasts only through a paid period', () => {
  const now = Date.UTC(2026, 0, 31, 14);
  const account = { orders: [], plan: null };
  assert.equal(addMonth(now), Date.UTC(2026, 1, 28, 14));
  const failed = beginOrder(account, false, now);
  assert.equal(beginOrder(account, true, now), failed);
  assert.equal(hasAccess(account, now), false);
  assert.equal(settleOrder(account, failed.id, 'failed', now), true);
  assert.equal(hasAccess(account, now), false);

  const paid = beginOrder(account, true, now);
  assert.equal(settleOrder(account, paid.id, 'succeeded', now), true);
  const former = account.plan.until;
  assert.equal(settleOrder(account, paid.id, 'succeeded', now), false);
  assert.equal(account.plan.until, former);
  assert.equal(beginOrder(account, false, now), null);
  const renewed = beginOrder(account, true, now, true);
  assert.equal(settleOrder(account, renewed.id, 'succeeded', now), true);
  assert.equal(account.plan.until, addMonth(former));
  account.plan.renew = false;
  assert.equal(beginOrder(account, true, now, true), null);
  assert.ok(hasAccess(account, former));
  assert.equal(hasAccess(account, account.plan.until), false);
  assert.equal(refund(account, now), true);
  assert.equal(account.plan.until, former);
  assert.ok(hasAccess(account, now));
  assert.equal(refund(account, now), true);
  assert.equal(hasAccess(account, now), false);
  assert.equal(refund(account, now), false);
  const retry = beginOrder(account, true, now);
  assert.equal(settleOrder(account, retry.id, 'succeeded', now), true);
  const renewalFailed = beginOrder(account, true, now, true);
  assert.equal(settleOrder(account, renewalFailed.id, 'failed', now), true);
  assert.equal(account.plan.until, former);
  assert.equal(expireDemoPlan(account, now), true);
  assert.equal(hasAccess(account, now), false);
});

test('Every seeded game has an entry point and local artwork', () => {
  assert.ok(existsSync(new URL('../adventure.html', import.meta.url)));
  assert.equal(games.find(game => game.id === firstGame).access, 'free');
  for (const game of games) {
    assert.ok(playable(game), game.id);
    assert.ok(existsSync(new URL(`../${game.image}`, import.meta.url)), game.image);
  }
});

test('A quiz requires a correct answer and the gestures deck waits for its card to be shown', () => {
  const letters = games.find(item => item.id === 'letters');
  let run = initialRun();
  run = updateRun(letters, run, 'pick', 0);
  assert.equal(updateRun(letters, run, 'next').step, 0);
  run = updateRun(letters, run, 'pick', 1);
  assert.equal(updateRun(letters, run, 'next').step, 1);

  const gestures = games.find(item => item.id === 'gestures');
  run = initialRun();
  assert.equal(updateRun(gestures, run, 'next').step, 0);
  run = updateRun(gestures, run, 'reveal');
  assert.equal(updateRun(gestures, run, 'next').step, 1);
});
