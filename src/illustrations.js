export const characters = {
  lera: { name: 'Лера', portrait: 'lera-calm' },
  mom: { name: 'Мама', portrait: 'mom-face' },
  hedge: { name: 'Шустрик', portrait: 'hedge' },
  worker: { name: 'Сотрудница парка', portrait: 'worker-face' },
  stranger: { name: 'Незнакомец', portrait: 'stranger-face' },
};

// Coordinates refer to the 3:2 illustration; y is the ground contact point.
const actor = (name, x, y, size, motion) => ({ name, x, y, size, motion });
const lera = (x, y = 81, motion) => actor('lera', x, y, 27, motion);
const hedge = (x, y = 81, detective = false, size = 8) => actor(detective ? 'detective' : 'hedge', x, y, size);
const mom = (x, y = 81, motion) => actor('mom', x, y, 35, motion);
const worker = (x, y = 81, motion) => actor('worker', x, y, 35, motion);
const stranger = (x, y = 81, motion) => actor('stranger', x, y, 36, motion);
const walk = (fromX, fromY, duration = 1.8) => ({ fromX, fromY, duration });
const stage = (image, place, actors, display, effect) => ({ image, place, actors, display, effect });
const bench = 'У скамейки';
const path = 'Парковая дорожка';
const plaza = 'Информационная стойка';
const room = 'Комната Леры';
const inGame = 'Королевство драконов';

export const stages = {
  bench: stage('park', bench, [mom(60, 79), lera(44), hedge(35, 83)]),
  flowers: stage('park', bench, [actor('mom', 76, 56, 20), lera(47), hedge(57, 83)], null, 'summer'),
  offer: stage('park', bench, [actor('mom', 75, 56, 20), actor('worker', 84, 59, 22), stranger(60, 79), lera(42), hedge(32, 84)]),
  pressure: stage('park', bench, [stranger(59, 79), lera(41), hedge(32, 84)], null, 'closer'),
  walk: stage('trail', path, [stranger(63, 76, walk(51, 81)), lera(46, 81, walk(34, 83)), hedge(27, 83)], null, 'moving'),
  quiet: stage('trail', 'За поворотом', [stranger(67, 75), lera(50), hedge(40, 83)], null, 'closer'),
  returnPath: stage('trail', path, [actor('stranger', 72, 67, 26), lera(44, 81, walk(57, 77)), hedge(54, 84)], null, 'moving'),
  helpArrives: stage('kiosk', plaza, [actor('stranger', 22, 68, 28), worker(66, 79, walk(78, 73)), lera(49, 81, 'call-out'), hedge(37, 84)], null, 'shine'),
  benchSafe: stage('park', 'Возле киоска', [actor('stranger', 23, 68, 28), lera(62, 81, 'call-out'), hedge(51, 84)]),
  report: stage('kiosk', plaza, [actor('stranger', 22, 70, 30), worker(65, 79), lera(48), hedge(37, 84)]),
  check: stage('kiosk', plaza, [actor('stranger', 26, 71, 31), worker(64, 79), lera(48), hedge(37, 84)]),
  stand: stage('kiosk', plaza, [worker(64, 79), lera(46), hedge(36, 84)]),
  call: stage('kiosk', plaza, [worker(64, 79), lera(46), hedge(36, 84)], 'phone'),
  reunion: stage('kiosk', plaza, [actor('worker', 71, 70, 28), mom(58, 80, walk(44, 74)), lera(45, 83), hedge(35, 84)], null, 'shine'),

  room: stage('room', room, [lera(34, 81), hedge(46, 84)]),
  game: stage('room', room, [lera(34, 81), hedge(46, 84)], null, 'shine'),
  gift: stage('room', room, [lera(34, 81), hedge(46, 84)], 'gift'),
  secret: stage('room', room, [lera(33, 81), hedge(44, 84)], 'secret'),
  lost: stage('room', room, [lera(33, 81), hedge(44, 84)], 'lost'),
  reply: stage('room', room, [lera(33, 81), hedge(44, 84)], 'reply'),
  urgent: stage('room', room, [lera(33, 81), hedge(44, 84)], 'urgent'),
  countdown: stage('room', room, [lera(33, 81), hedge(44, 84)], 'countdown'),
  flight: stage('castle', inGame, [], null, 'flight'),
  investigate: stage('room', room, [mom(23, 78), lera(39, 81), hedge(48, 84)], 'gift'),
  detective: stage('room', room, [lera(36, 81), hedge(48, 84, true)], null, 'shine'),
  replyTogether: stage('room', room, [mom(23, 78), lera(39, 81), hedge(48, 84)], 'reply'),
  recovery: stage('room', room, [mom(24, 78), lera(40, 81), hedge(49, 84)], 'recovery'),
  settings: stage('room', room, [lera(36, 81), hedge(48, 84, true)], 'settings'),
  sessions: stage('room', room, [lera(36, 81), hedge(48, 84, true)], 'sessions'),
  protection: stage('room', room, [lera(36, 81), hedge(48, 84, true)], 'protection'),
  homeSafe: stage('room', room, [mom(24, 78), lera(40, 81), hedge(49, 84)], null, 'shine'),
  bonus: stage('castle', 'Дело интернет-детектива', [hedge(33, 77, true, 14)], null, 'shine'),
};

export const displays = {
  phone: { icon: 'phone', title: 'Мама', text: 'Звонок по знакомому номеру', tone: 'mint' },
  gift: { icon: 'gift', title: 'Тебе подарок!', text: 'Золотой дракон и 10 000 монет', tone: 'lilac' },
  secret: { icon: 'key', title: 'Нужен пароль', text: 'Запрос от отправителя подарка', tone: 'lilac' },
  lost: { icon: 'cloud', title: 'Игра закрылась', text: 'В сундуке пусто', tone: 'quiet' },
  reply: { icon: 'voice', title: 'Новое сообщение', text: 'Отправитель снова что-то просит', tone: 'quiet' },
  urgent: { icon: 'clock', title: 'Последний шанс?', text: '«Осталось 2 минуты!»', tone: 'amber' },
  countdown: { icon: 'clock', title: '«10 секунд!»', text: 'Отправитель опять торопит', tone: 'amber' },
  recovery: { icon: 'shield', title: 'Вернуть доступ', text: 'Настройки самой игры', tone: 'mint' },
  settings: { icon: 'shield', title: 'Настройки игры', text: 'Входы и защита', tone: 'mint' },
  sessions: { icon: 'people', title: 'Список входов', text: 'Знакомые устройства', tone: 'mint' },
  protection: { icon: 'key', title: 'Защита аккаунта', text: 'Отдельный пароль и второй шаг', tone: 'mint' },
};
