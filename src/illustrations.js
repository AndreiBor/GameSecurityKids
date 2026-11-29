export const characters = {
  lera: { name: 'Лера', portrait: 'lera-calm' },
  mom: { name: 'Мама', portrait: 'mom-face' },
  hedge: { name: 'Шустрик', portrait: 'hedge' },
  worker: { name: 'Сотрудница парка', portrait: 'worker-face' },
  stranger: { name: 'Незнакомец', portrait: 'stranger-face' },
};

const actor = (name, left, size, bottom = 6, motion = '') => ({ name, left, size, bottom, motion });
const lera = (left, motion) => actor('lera', left, 60, 5, motion);
const hedge = (left, detective = false) => actor(detective ? 'detective' : 'hedge', left, 23, 5);
const mom = (left, motion) => actor('mom', left, 82, 5, motion);
const worker = (left, motion) => actor('worker', left, 81, 5, motion);
const stranger = (left, motion) => actor('stranger', left, 82, 5, motion);
const stage = (image, place, actors, display, effect) => ({ image, place, actors, display, effect });
const bench = 'У скамейки';
const path = 'Парковая дорожка';
const plaza = 'Информационная стойка';
const room = 'Комната Леры';
const inGame = 'Королевство драконов';

export const stages = {
  bench: stage('park', bench, [mom(58), lera(44), hedge(33)]),
  flowers: stage('park', bench, [actor('mom', 80, 34, 26), lera(47), hedge(57)], null, 'summer'),
  offer: stage('park', bench, [actor('mom', 77, 29, 33), actor('worker', 87, 34, 32), stranger(58), lera(42), hedge(32)]),
  pressure: stage('park', bench, [stranger(58), lera(38), hedge(29)], null, 'closer'),
  walk: stage('trail', path, [stranger(63, 'walk'), lera(45, 'walk'), hedge(36)], null, 'moving'),
  quiet: stage('trail', 'За поворотом', [stranger(69), lera(51), hedge(42)], null, 'closer'),
  returnPath: stage('trail', path, [actor('stranger', 74, 46, 22), lera(39, 'back'), hedge(52)], null, 'moving'),
  helpArrives: stage('kiosk', plaza, [actor('stranger', 20, 41, 23), worker(65, 'back'), lera(48, 'call-out'), hedge(39)], null, 'shine'),
  benchSafe: stage('park', 'Возле киоска', [actor('stranger', 13, 39, 25), lera(61, 'call-out'), hedge(51)]),
  report: stage('kiosk', plaza, [actor('stranger', 19, 50, 21), worker(61), lera(46), hedge(37)]),
  check: stage('kiosk', plaza, [actor('stranger', 25, 53, 19), worker(60), lera(45), hedge(35)]),
  stand: stage('kiosk', plaza, [worker(61), lera(45), hedge(35)]),
  call: stage('kiosk', plaza, [worker(62), lera(46), hedge(36)], 'phone'),
  reunion: stage('kiosk', plaza, [actor('worker', 68, 52, 13), mom(56, 'back'), lera(44), hedge(34)], null, 'shine'),
  room: stage('room', room, [lera(33), hedge(43)]),
  game: stage('room', room, [lera(34), hedge(46)], null, 'shine'),
  gift: stage('room', room, [lera(34), hedge(46)], 'gift'),
  secret: stage('room', room, [lera(32), hedge(43)], 'secret'),
  lost: stage('room', room, [lera(32), hedge(43)], 'lost'),
  reply: stage('room', room, [lera(32), hedge(43)], 'reply'),
  urgent: stage('room', room, [lera(32), hedge(43)], 'urgent'),
  countdown: stage('room', room, [lera(32), hedge(43)], 'countdown'),
  flight: stage('castle', inGame, [], null, 'flight'),
  investigate: stage('room', room, [mom(25), lera(40), hedge(49)], 'gift'),
  detective: stage('room', room, [lera(36), hedge(48, true)], null, 'shine'),
  replyTogether: stage('room', room, [mom(25), lera(40), hedge(49)], 'reply'),
  recovery: stage('room', room, [mom(26), lera(41), hedge(50)], 'recovery'),
  settings: stage('room', room, [lera(36), hedge(48, true)], 'settings'),
  sessions: stage('room', room, [lera(36), hedge(48, true)], 'sessions'),
  protection: stage('room', room, [lera(36), hedge(48, true)], 'protection'),
  homeSafe: stage('room', room, [mom(25), lera(41), hedge(50)], null, 'shine'),
  bonus: stage('castle', 'Дело интернет-детектива', [hedge(33, true)], null, 'shine'),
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
