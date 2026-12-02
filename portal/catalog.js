const topic = (id, name, children = []) => ({ id, name, children });

export const categories = [
  {
    id: 'safety', name: 'Безопасность детей', icon: 'shield', tone: 'mint',
    description: 'На улице, дома и в интернете',
    topics: [
      topic('digital', 'Цифровая безопасность'),
      topic('behavior', 'Безопасное поведение', [
        topic('fire', 'Огонь'), topic('water', 'Водоёмы и лёд'), topic('strangers', 'Незнакомые люди'),
        topic('road', 'Дорога'), topic('hygiene', 'Гигиена'),
      ]),
      topic('social', 'Эмоциональная и социальная безопасность', [
        topic('social-communication', 'Общение с детьми и взрослыми'),
        topic('kindergarten', 'Детский сад'), topic('school', 'Школа'),
      ]),
      topic('food', 'Безопасность питания'),
    ],
  },
  {
    id: 'learning', name: 'Обучающие игры', icon: 'book', tone: 'lilac',
    description: 'Чтение, счёт и школьные предметы',
    topics: [
      topic('reading', 'Чтение'), topic('counting', 'Счёт'), topic('general', 'Общее развитие', [topic('directions', 'Лево и право')]),
      topic('retelling', 'Пересказ'), topic('composition', 'Сочинение'), topic('creativity', 'Творческое мышление'),
      topic('emotions', 'Эмоциональный интеллект'), topic('math', 'Математика'), topic('physics', 'Физика'),
      topic('chemistry', 'Химия'), topic('geography', 'География'), topic('biology', 'Биология'), topic('history', 'История'),
    ],
  },
  {
    id: 'together', name: 'Качественное время вместе', icon: 'people', tone: 'peach',
    description: 'С семьёй и с друзьями',
    topics: [
      topic('with-adults', 'Игры для детей и взрослых'),
      topic('with-children', 'Игры для компании детей'),
    ],
  },
];

export const firstGame = 'safe-adventures';

export const games = [
  {
    id: firstGame, title: 'Мир безопасных приключений', image: 'assets/art/title.webp', tone: 'mint',
    description: 'Помогите Лере принять решение в парке и распознать хитрое сообщение в игре.',
    topics: ['strangers', 'digital'], ages: [6, 10], minutes: 15, players: '1 игрок', kind: 'adventure',
    access: 'free', trains: ['park-safety', 'digital-safety'],
    instructions: 'Выберите историю на карте и решайте, как поступить Лере. Выбор меняет события. В конце можно получить значок и попробовать другой путь.',
  },
  {
    id: 'letters', title: 'Буквы вокруг нас', image: 'assets/portal/letters.webp', tone: 'lilac',
    description: 'Найдите первую букву в знакомых словах.',
    topics: ['reading'], ages: [5, 7], minutes: 4, players: '1 игрок', kind: 'quiz',
    access: 'free', trains: ['letters'],
    instructions: 'Прочитайте слово или попросите взрослого произнести его. Назовите первый звук и выберите букву, которой он обозначается.',
  },
  {
    id: 'syllables', title: 'Собери слово по слогам', image: 'assets/portal/syllables.webp', tone: 'blue',
    description: 'Соедините слоги и прочитайте короткие слова.',
    topics: ['reading'], ages: [5, 7], minutes: 5, players: '1 игрок', kind: 'quiz',
    access: 'premium', trains: ['syllables'], requires: { letters: 'independent' },
    instructions: 'Первый слог уже на экране. Подберите к нему второй, чтобы получилось нужное слово. Прочитайте его целиком.',
  },
  {
    id: 'counting', title: 'Считаем до пяти', image: 'assets/portal/counting.webp', tone: 'mint',
    description: 'Посчитайте яблоки и подберите нужную цифру.',
    topics: ['counting', 'math'], ages: [4, 6], minutes: 3, players: '1 игрок', kind: 'quiz',
    access: 'free', trains: ['count-five', 'count-objects'],
    instructions: 'Пересчитайте яблоки по одному. Затем выберите число, которое показывает, сколько яблок всего.',
  },
  {
    id: 'gestures', title: 'Покажи без слов', image: 'assets/portal/gestures.webp', tone: 'peach',
    description: 'Возьмите карточку и покажите действие, чтобы друзья его угадали.',
    topics: ['with-children'], ages: [6, 12], minutes: 10, players: 'От 3 игроков', kind: 'cards',
    access: 'free', trains: ['take-turns'], privateCards: true,
    instructions: 'Возьмите одну карточку так, чтобы её видел только ведущий. Покажите действие жестами. Когда друзья угадают, передайте ход следующему.',
    cards: [
      'Полить высокий подсолнух', 'Бесшумно пройти мимо спящего кота', 'Надуть большой воздушный шар',
      'Удержать зонт на сильном ветру', 'Поймать снежинку ладонью', 'Везти очень тяжёлую тележку',
      'Спасать бумажный кораблик из лужи', 'Собрать яблоки с высокой ветки',
    ],
  },
  {
    id: 'family-stories', title: 'Семейные истории', image: 'assets/portal/stories.webp', tone: 'lilac',
    description: 'Продолжите начало сказки по очереди и придумайте ей финал.',
    topics: ['with-adults', 'retelling', 'composition', 'creativity'], ages: [5, 10], minutes: 10,
    players: 'Ребёнок и взрослый', kind: 'cards', access: 'premium', adult: true,
    trains: ['retell', 'invent', 'take-turns'],
    instructions: 'Взрослый читает начало вслух. Каждый добавляет по одному предложению. В конце ребёнок пересказывает, что получилось, и выбирает любимый момент.',
    cards: [
      'Во дворе появился почтовый ящик для писем сказочным героям. Первым туда заглянул…',
      'В парке Лера нашла карту, которая показывала только места, где кому-то нужна помощь.',
      'Перед сном книга открылась на пустой странице. На ней вдруг появился рисунок.',
      'Крошечная улитка собралась в путешествие и взяла с собой только один предмет.',
      'Три друга услышали музыку из закрытой коробки и решили узнать, кто играет.',
      'У крыльца лежала необычная пуговица. К вечеру она показала дорогу к…',
    ],
  },
  {
    id: 'directions', title: 'Куда повернуть?', image: 'assets/portal/directions.webp', tone: 'blue',
    description: 'Помогите белке отличить левую сторону от правой.',
    topics: ['directions'], ages: [5, 7], minutes: 4, players: '1 игрок', kind: 'quiz',
    access: 'free', trains: ['directions'],
    instructions: 'Посмотрите, с какой стороны от белки находится предмет. Выберите «Слева» или «Справа».',
  },
].map(game => ({ ...game, status: 'published' }));

function expand(node, category, parents = []) {
  return [
    { ...node, category, parents, depth: parents.length },
    ...node.children.flatMap(child => expand(child, category, [...parents, node.id])),
  ];
}

const standardTopics = categories.flatMap(category => category.topics.flatMap(item => expand(item, category.id)));

export function topicsFor(custom = []) {
  return [...standardTopics, ...custom.map(item => ({ ...item, children: [], parents: [], depth: 0 }))];
}

export function allGames(edits = []) {
  const values = new Map(games.map(game => [game.id, game]));
  for (const edit of edits) values.set(edit.id, edit);
  return [...values.values()];
}

export function matchTopic(game, id, topics) {
  return game.topics.some(gameTopic => gameTopic === id || topics.find(item => item.id === gameTopic)?.parents.includes(id));
}

export function parseAge(value) {
  if (!/^\d{1,2}(?:-\d{1,2})?$/.test(value ?? '')) return null;
  const [min, max = min] = value.split('-').map(Number);
  return min >= 3 && min <= max && max <= 17 ? [min, max] : null;
}

export function filtersFrom(params, topics) {
  const category = categories.some(item => item.id === params.get('category')) ? params.get('category') : '';
  const themeIds = (params.get('topics') ?? '').split(',').filter(Boolean);
  return {
    category,
    age: parseAge(params.get('age')) ? params.get('age') : '',
    topics: [...new Set(themeIds)].filter(id => topics.some(item => item.id === id && (!category || item.category === category))),
    access: ['free', 'premium'].includes(params.get('access')) ? params.get('access') : '',
  };
}

export function catalogUrl(filters = {}) {
  const params = new URLSearchParams();
  if (filters.category) params.set('category', filters.category);
  if (filters.age) params.set('age', filters.age);
  if (filters.topics?.length) params.set('topics', filters.topics.join(','));
  if (filters.access) params.set('access', filters.access);
  return '#catalog' + (params.size ? `?${params}` : '');
}

export function filterGames(entries, filters, topics) {
  const age = parseAge(filters.age);
  return entries.filter(game => game.status === 'published'
    && (!age || (game.ages[0] <= age[1] && game.ages[1] >= age[0]))
    && (!filters.category || game.topics.some(id => topics.some(item => item.id === id && item.category === filters.category)))
    && (!filters.topics?.length || filters.topics.some(id => matchTopic(game, id, topics)))
    && (!filters.access || game.access === filters.access));
}

export const skills = [
  { id: 'letters', name: 'узнавать буквы', topic: 'reading', ages: [4, 9], question: 'Может ли ребёнок назвать букву, глядя на неё?' },
  { id: 'syllables', name: 'складывать буквы в слоги', topic: 'reading', ages: [5, 9], after: 'letters', question: 'Может ли ребёнок соединить две знакомые буквы в простой слог?' },
  { id: 'count-five', name: 'считать до пяти', topic: 'counting', ages: [3, 8], question: 'Может ли ребёнок самостоятельно сосчитать до пяти?' },
  { id: 'count-objects', name: 'пересчитывать предметы', topic: 'counting', ages: [4, 8], question: 'Может ли ребёнок пересчитать пять предметов и сказать, сколько их всего?' },
  { id: 'directions', name: 'различать лево и право', topic: 'directions', ages: [4, 9], question: 'Может ли ребёнок показать, где слева и справа от него?' },
  { id: 'retell', name: 'пересказывать события по порядку', topic: 'retelling', ages: [5, 12], question: 'Может ли ребёнок по порядку рассказать, что произошло в короткой истории?' },
  { id: 'invent', name: 'придумывать продолжение истории', topic: 'creativity', ages: [5, 12], question: 'Может ли ребёнок придумать, что произойдёт дальше в короткой истории?' },
  { id: 'take-turns', name: 'играть по очереди', topic: 'with-children', ages: [4, 12], question: 'Может ли ребёнок дождаться своего хода и передать его другому игроку?' },
  { id: 'park-safety', name: 'обращаться за помощью', topic: 'strangers', ages: [6, 12], question: 'Может ли ребёнок назвать взрослого, к которому обратится за помощью в парке?' },
  { id: 'digital-safety', name: 'распознавать подозрительные сообщения', topic: 'digital', ages: [6, 14], question: 'Сможет ли ребёнок объяснить, что делать, если неизвестный человек просит игровой пароль?' },
];

export const answers = [
  ['independent', 'Самостоятельно'], ['help', 'С подсказкой'], ['not-yet', 'Пока нет'], ['unknown', 'Не знаю'],
];
const levels = { 'not-yet': 0, help: 1, independent: 2 };
const related = { math: ['counting'], composition: ['creativity'], 'with-adults': ['retelling', 'creativity', 'with-children'] };

export function nextQuestion(quiz, topics) {
  const inRange = skill => quiz.age >= skill.ages[0] && quiz.age <= skill.ages[1];
  const wanted = quiz.topics.flatMap(id => [
    id, ...(related[id] ?? []), ...topics.filter(item => item.parents.includes(id)).map(item => item.id),
  ]);
  return skills.find(skill => inRange(skill)
    && (!wanted.length || wanted.includes(skill.topic))
    && !Object.hasOwn(quiz.answers, skill.id)
    && (!skill.after || quiz.answers[skill.after] === 'independent'));
}

export function recommendations(entries, quiz, topics) {
  return filterGames(entries, { age: String(quiz.age), topics: quiz.topics }, topics)
    .filter(game => Object.entries(game.requires ?? {}).every(([skill, level]) => (levels[quiz.answers[skill]] ?? -1) >= levels[level]))
    .map(game => {
      const practice = game.trains.filter(id => ['not-yet', 'help'].includes(quiz.answers[id]));
      const names = practice.map(id => skills.find(skill => skill.id === id)?.name).filter(Boolean);
      return {
        game,
        score: practice.length,
        reason: names.length ? `Можно потренироваться ${names.join(', ')}.` : 'Подходит по возрасту и выбранным темам.',
      };
    })
    .sort((a, b) => b.score - a.score || Number(a.game.access === 'premium') - Number(b.game.access === 'premium'))
    .slice(0, 6);
}

export const coverOptions = [
  ['assets/art/title.webp', 'Лера и Шустрик'],
  ['assets/portal/letters.webp', 'Книги и буквы'],
  ['assets/portal/syllables.webp', 'Буквенные кубики'],
  ['assets/portal/counting.webp', 'Яблоки'],
  ['assets/portal/gestures.webp', 'Хамелеон'],
  ['assets/portal/stories.webp', 'Семейное чтение'],
  ['assets/portal/directions.webp', 'Лесная тропинка'],
];
