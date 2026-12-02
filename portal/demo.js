const stateKey = 'igroteka-demo-v1';
const tabKey = 'igroteka-tab-v1';

function read(key, tab = false) {
  try {
    return JSON.parse((tab ? sessionStorage : localStorage).getItem(key)) ?? {};
  } catch {
    return {};
  }
}

function write(key, value, tab = false) {
  try {
    (tab ? sessionStorage : localStorage).setItem(key, JSON.stringify(value));
  } catch {
    // The current page can still be used with browser storage disabled.
  }
}

export function readState() {
  const saved = read(stateKey);
  return {
    accounts: Array.isArray(saved.accounts) ? saved.accounts : [],
    email: typeof saved.email === 'string' ? saved.email : '',
    edits: Array.isArray(saved.edits) ? saved.edits : [],
    topics: Array.isArray(saved.topics) ? saved.topics : [],
    audit: Array.isArray(saved.audit) ? saved.audit : [],
  };
}

export function readTab() {
  return read(tabKey, true);
}

export const saveState = state => write(stateKey, state);
export const saveTab = tab => write(tabKey, tab, true);

export const accountFor = (state, email = state.email) => state.accounts.find(item => item.email === email);
export const hasAccess = (account, now = Date.now()) => Boolean(account?.plan?.until > now);
export const emailAddress = value => String(value).trim().toLowerCase();
export const isContactValid = value => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export function returnPath(value) {
  return /^#(?:account|subscription|checkout(?:\?game=[a-z0-9-]+)?|(?:game|play)\/[a-z0-9-]+)$/.test(value ?? '') ? value : '#account';
}

export function newLogin(email, next, now = Date.now()) {
  return { token: crypto.randomUUID(), email, next: returnPath(next), sentAt: now, expires: now + 15 * 60_000 };
}

export function validLogin(login, token, now = Date.now()) {
  return Boolean(login && token && login.token === token && now < login.expires);
}

export function confirmLogin(state, tab, token, consent, now = Date.now()) {
  const login = tab.login;
  if (!validLogin(login, token, now)) return null;
  if (!accountFor(state, login.email)) {
    if (!consent) return null;
    state.accounts.push({ email: login.email, joined: now, orders: [], plan: null });
  }
  state.email = login.email;
  delete tab.login;
  return login.next;
}

export const DEMO_AMOUNT = 1;

export function addMonth(value) {
  const date = new Date(value);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + 1);
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return date.getTime();
}

export function beginOrder(account, renew, now = Date.now(), recurring = false) {
  if (!account || (recurring ? !account.plan?.renew || !hasAccess(account, now) : hasAccess(account, now))) return null;
  const pending = account.orders.find(order => order.status === 'pending');
  if (pending) return pending;

  const order = {
    id: crypto.randomUUID(), created: now, amount: DEMO_AMOUNT,
    status: 'pending', renew, recurring,
  };
  account.orders.unshift(order);
  return order;
}

export function settleOrder(account, id, status, now = Date.now()) {
  const order = account?.orders.find(item => item.id === id);
  if (!order || order.status !== 'pending' || !['succeeded', 'failed'].includes(status)) return false;

  if (status === 'succeeded' && order.recurring && !account.plan?.renew) return false;
  order.status = status;
  order.updated = now;
  if (status === 'succeeded') {
    order.from = order.recurring ? Math.max(now, account.plan.until) : now;
    order.until = addMonth(order.from);
    account.plan = { until: order.until, renew: order.renew, orderId: order.id };
  }
  return true;
}

export function canRefund(account) {
  return Boolean(account?.plan && account.orders.some(order => order.id === account.plan.orderId && order.status === 'succeeded'));
}

export function refund(account, now = Date.now()) {
  if (!canRefund(account)) return false;
  const order = account.orders.find(item => item.id === account.plan.orderId);
  order.status = 'refunded';
  order.updated = now;
  const remaining = account.orders
    .filter(item => item.status === 'succeeded' && !item.simulatedExpiry && item.until > now)
    .sort((a, b) => b.until - a.until)[0];
  if (remaining) account.plan = { until: remaining.until, renew: false, orderId: remaining.id };
  else {
    account.plan.renew = false;
    account.plan.until = Math.min(account.plan.until, now);
  }
  return true;
}

export function expireDemoPlan(account, now = Date.now()) {
  if (!hasAccess(account, now)) return false;
  for (const order of account.orders) {
    if (order.status === 'succeeded' && order.until > now) order.simulatedExpiry = true;
  }
  account.plan.until = now;
  account.plan.renew = false;
  return true;
}
