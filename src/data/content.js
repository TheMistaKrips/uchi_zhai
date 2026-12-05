// Весь контент сайта в одном месте.
// Сейчас это значения по умолчанию. Позже админка будет сохранять такой же объект
// через API (/api/content), а сайт подхватит его в ContentProvider без правок в разметке.
// Структура = контракт с админкой: меняя её, меняйте и админку.

const img = (name) => `/img/${name}.svg`

export const defaultContent = {
  version: 1,

  brand: {
    name: 'УчиЗнай',
    logo: '/img/logo.jpg',
  },

  // Сезонное оформление: снег, гирлянда, еловые ветки. Даты в формате ММ-ДД.
  season: { enabled: true, from: '12-01', to: '02-28' },

  contacts: {
    phones: [
      { label: 'Телефон', value: '+7 906 218-06-70' },
      { label: 'Второй номер', value: '+7 906 218-01-13' },
    ],
    telegram: { label: 'Написать в Telegram', value: '@Uchirukld', url: 'https://t.me/Uchirukld' },
    channel: { label: 'Наш канал', value: 't.me/Uchi39_ru', url: 'https://t.me/Uchi39_ru' },
    max: { label: 'Мессенджер Max', value: 'Написать в Max', url: '' }, // ссылку добавить из админки
    instagram: { label: 'Instagram', value: '@uchi.39', url: 'https://instagram.com/uchi.39' },
    address: 'Калининград, ул. Краснооктябрьская, 17, БЦ «Парус», 6 этаж',
  },

  nav: [
    { label: 'Мастер-классы', href: '#mk', sub: 'Новогодние, каждые выходные', image: img('mk'), bg: '#FFF0EE' },
    { label: 'Направления', href: '#dirs', sub: '11 направлений от 6 лет', image: img('math'), bg: '#FFF7E0' },
    { label: 'Программирование', href: '#code', sub: '5 уровней, от Scratch до Python', image: img('code'), bg: '#EAF4FF' },
    { label: 'О центре', href: '#about', sub: 'Как мы учим, Speed Cubing', image: img('cube'), bg: '#F4EEFF' },
    { label: 'Контакты', href: '#contacts', sub: 'Адрес, телефоны, мессенджеры', image: img('arduino'), bg: '#E8FAF7' },
  ],

  hero: {
    tag: 'Калининград · дети от 6 лет',
    titleTop: 'Учиться так,',
    titleMiddle: 'чтобы просили',
    titleAccent: 'ещё!',
    text: 'Мы не заставляем учиться. Дети сами просят: «А можно ещё?» Преподавателя и одногруппников можно увидеть, услышать… и даже обнять.',
    primaryCta: 'Записаться на мастер-класс',
    secondaryCta: 'Выбрать направление',
    pills: ['Программирование', 'Математика', 'Английский', 'ОГЭ и ЕГЭ', 'Электроника', 'Кубик Рубика', 'Скетчинг', 'Дизайн'],
  },

  // Окно записи само откроется через N секунд после входа (один раз за визит). 0 = не открывать.
  popup: { delaySeconds: 8 },

  masterClasses: {
    title: 'Мастер-классы',
    titleAccent: 'в декабре',
    text: 'Электроника, валяние, пряники и финансовая игра. Всё, что сделает ребёнок, он заберёт домой.',
    note: 'Мест мало — бронируйте заранее',
    empty: 'Новые мастер-классы скоро появятся. Подпишитесь на наш Telegram, чтобы не пропустить.',
    // startsAt — дата и время начала по Калининграду. После этого момента карточка скрывается сама.
    items: [
      { id: 'mk-money', title: 'Финансовая игра «Накопи на мечту»', desc: 'Учимся распоряжаться деньгами и копить на мечту.', startsAt: '2026-12-06T14:00:00+02:00', price: 750, image: img('coin') },
      { id: 'mk-snowman', title: 'Электроника «Музыкальный снеговик»', desc: 'Собираем снеговика, который играет мелодии.', startsAt: '2026-12-06T16:00:00+02:00', price: 1450, image: img('snowman') },
      { id: 'mk-decoupage', title: 'Декупаж «Ёлочные игрушки»', desc: 'Уникальные украшения для семейной ёлки.', startsAt: '2026-12-13T14:00:00+02:00', price: 850, image: img('ornament') },
      { id: 'mk-candles', title: 'Свечи и подсвечник', desc: 'Уютные свечи и подсвечник своими руками.', startsAt: '2026-12-13T16:00:00+02:00', price: 850, image: img('candle') },
      { id: 'mk-gnome', title: 'Валяние «Гном из носков»', desc: 'Очаровательный новогодний гном из шерсти.', startsAt: '2026-12-20T14:00:00+02:00', price: 950, image: img('gnome') },
      { id: 'mk-gnome-light', title: 'Электроника «Светящийся гномик»', desc: 'Собираем схему — и гномик сияет.', startsAt: '2026-12-20T16:00:00+02:00', price: 1450, image: img('gnomeLight') },
      { id: 'mk-cookies', title: 'Раскрашивание пряников', desc: 'Цветная глазурь и съедобные шедевры.', startsAt: '2026-12-27T14:00:00+02:00', price: 950, image: img('cookie') },
      { id: 'mk-sheep', title: 'Валяние «Овечка»', desc: 'Пушистая овечка — уютный подарок близким.', startsAt: '2026-12-27T16:00:00+02:00', price: 950, image: img('sheep') },
    ],
  },

  directions: {
    title: 'Чему',
    titleAccent: 'мы учим',
    text: '11 направлений для детей от 6 лет. Поможем подобрать группу по возрасту и уровню.',
    featured: {
      badge: '5 уровней · курс на год',
      title: 'Программирование',
      text: 'От первых игр на Scratch до 3D в Blender, Unity и приложений на Java.',
      button: 'Смотреть уровни',
      image: img('code'),
    },
    items: [
      { id: 'math', name: 'Математика', desc: 'Счёт в уме, логика и задачи — через игру.', image: img('math'), bg: '#FFF0EE' },
      { id: 'english', name: 'Английский язык', desc: 'Говорим и играем без зубрёжки.', image: img('english'), bg: '#EAF4FF' },
      { id: 'oge', name: 'Подготовка к ОГЭ', desc: 'Разбираем задания и идём на экзамен уверенно.', image: img('oge'), bg: '#F6F6F8' },
      { id: 'ege', name: 'Подготовка к ЕГЭ', desc: 'Системная подготовка к высоким баллам.', image: img('ege'), bg: '#FFF0EE' },
      { id: 'cube', name: 'Кубик Рубика', desc: 'Speed Cubing: 3×3, пирамидка, зеркальный.', image: img('cube'), bg: '#FFF7E0' },
      { id: 'design', name: 'Графический дизайн', desc: 'Композиция, цвет и первые макеты.', image: img('design'), bg: '#F4EEFF' },
      { id: 'sketch', name: 'Скетчинг', desc: 'Рисуем быстро и красиво.', image: img('sketch'), bg: '#FFF0EE' },
      { id: 'arduino', name: 'Электроника на Arduino', desc: 'Собираем и программируем устройства.', image: img('arduino'), bg: '#E8FAF7' },
      { id: 'elec', name: 'Электроника и пайка', desc: 'Паяем светящиеся и музыкальные схемы.', image: img('elec'), bg: '#FFF7E0' },
      { id: 'mk', name: 'Мастер-классы', desc: 'Творчество и инженерия по выходным.', image: img('mk'), bg: '#FFF0EE', href: '#mk' },
    ],
  },

  // Курсы, из которых родитель выбирает в окне записи
  courseOptions: ['Программирование', 'Математика', 'Английский', 'ОГЭ', 'ЕГЭ', 'Speed Cubing', 'Кубик Рубика', 'Дизайн', 'Скетчинг', 'Arduino', 'Электроника', 'Пока не знаю'],

  programming: {
    title: 'Программирование:',
    titleAccent: '5 ступеней',
    text: 'Каждый уровень длится учебный год и заканчивается защитой своего проекта.',
    defaultLevel: 'expert',
    levels: [
      { id: 'junior', name: 'Junior', about: 'Программа уровня скоро появится. Подробности по телефону.', duration: 'учебный год', age: '', price: '', modules: [] },
      { id: 'middle', name: 'Middle', about: 'Программа уровня скоро появится. Подробности по телефону.', duration: 'учебный год', age: '', price: '', modules: [] },
      {
        id: 'high', name: 'High', about: 'Игры и приложения: от Scratch до первых браузерных игр на JavaScript.', duration: 'учебный год', age: '', price: '',
        modules: [
          { name: 'Scratch III', tag: 'Модуль 1', items: ['Переменные, циклы, функции', 'Flappy Bird, Atari Breakout'], image: img('scratch') },
          { name: 'Thunkable', tag: 'Модуль 2', items: ['Приложения для телефона', '«Ударная установка», «Переводчик»'], image: img('thunk') },
          { name: 'Stencyl II и JavaScript', tag: 'Модули 3–4', items: ['Многоуровневые игры', 'Котик-акинатор, «Шар судьбы»'], image: img('stencyl') },
        ],
      },
      {
        id: 'expert', name: 'Expert', about: '3D-графика и настоящие игровые движки, на которых делают большие игры.', duration: 'учебный год', age: '', price: '',
        modules: [
          { name: 'Unity', tag: '9 уроков', items: ['Движок Unity и язык C#', 'GUI, координаты, 3D'], image: img('unity') },
          { name: 'Blender', tag: '3D-моделирование', items: ['Вершины, рёбра, полигоны', 'Материалы, текстуры, рендер'], image: img('blender') },
          { name: 'Unreal Engine', tag: '11 уроков', items: ['Unreal Engine 4', 'Визуальный язык Blueprints'], image: img('unreal') },
        ],
      },
      {
        id: 'super', name: 'Super', about: 'Сайты, Android-приложения и игры на Python. Дальше — курс PHP-SQL.', duration: 'учебный год', age: '', price: '',
        modules: [
          { name: 'HTML, CSS, JavaScript', tag: 'Модуль 1', items: ['Вёрстка, формы, медиа', 'Основы JS и jQuery'], image: img('web') },
          { name: 'Android на Java', tag: 'Модуль 2', items: ['Основы Java, XML', 'Свои приложения'], image: img('android') },
          { name: '2D-игры на Python', tag: 'Модуль 3', items: ['Функции, списки, ООП', 'Свои игры'], image: img('python') },
        ],
      },
    ],
  },

  about: {
    title: 'Как мы',
    titleAccent: 'учим',
    steps: [
      { title: 'Оставляете заявку', text: 'На сайте, в Telegram или по телефону — перезвоним и ответим на вопросы.' },
      { title: 'Подбираем группу', text: 'По возрасту, уровню и удобному расписанию.' },
      { title: 'Учимся играя', text: 'Живые занятия, проекты и общение с ребятами.' },
      { title: 'Празднуем успех', text: 'Открытый урок, защита проектов, сертификаты — и пицца!' },
    ],
    live: {
      badge: 'Почему не онлайн',
      title: 'Живые уроки,',
      titleAccent: 'а не экран',
      text: 'У нас преподавателя и одногруппников можно:',
      chips: ['увидеть', 'услышать', 'и даже обнять'],
      author: 'Команда «УчиЗнай»',
      source: 'из нашего Telegram-канала @Uchi39_ru',
    },
    perks: [
      { icon: '♥', title: 'Не заставляем — увлекаем', text: 'Дети сами просят: «А можно ещё?»' },
      { icon: '₽', title: 'Маткапитал и рассрочка', text: 'Годовой абонемент: выгодно, удобное расписание.' },
      { icon: '13%', title: 'Возврат 13% налога', text: 'Подготовим документы для вычета.' },
      { icon: '☀', title: 'Летом тоже интересно', text: 'Городской лагерь, интенсивы и выездные туры.' },
    ],
  },

  // Блок «Новый курс». visible: false — блок полностью скрыт.
  promo: {
    visible: true,
    badge: 'Новый курс',
    title: 'Speed Cubing',
    text: '8 занятий за 2 месяца: кубик 3×3, пирамидка и зеркальный кубик. Финал — турнир «Кубок Учи.Знай». И 3 кубика в подарок!',
    image: img('cube'),
    prices: [
      { label: 'Полная стоимость', value: '13 333 ₽', strike: true, highlight: false },
      { label: 'Для новых учеников', value: '8 000 ₽', strike: false, highlight: true },
      { label: 'Кто уже у нас', value: '7 500 ₽', strike: false, highlight: false },
    ],
    button: 'Записаться на курс',
    course: 'Speed Cubing',
  },

  // Преподаватели: { id, name, role, about, photo }. Пока пусто — показываем аккуратные заглушки.
  teachers: {
    title: 'Наши преподаватели',
    placeholders: 4,
    items: [],
  },

  gallery: {
    title: 'Жизнь',
    titleAccent: 'центра',
    link: { label: 'Больше в нашем Telegram →', url: 'https://t.me/Uchi39_ru' },
    // photo — загруженное фото; пока фото нет, показываем иллюстрации
    items: [
      { image: img('elec'), bg: '#FFF0EE', size: 'big' },
      { image: img('cookie'), bg: '#FFF4EA' },
      { image: img('snowman'), bg: '#EAF4FF' },
      { image: img('blender'), bg: '#141414', size: 'wide' },
      { image: img('sheep'), bg: '#EEF8F0' },
      { image: img('arduino'), bg: '#E8FAF7' },
    ],
    placeholderText: 'Скоро здесь будут фото с наших занятий',
  },

  // Отзывы: { id, name, child, text }
  reviews: {
    title: 'Отзывы',
    titleAccent: 'родителей',
    placeholders: 3,
    items: [],
  },

  faq: {
    title: 'Частые',
    titleAccent: 'вопросы',
    items: [
      { q: 'С какого возраста можно заниматься?', a: 'Ждём детей от 6 лет. Группу подбираем по возрасту и уровню.' },
      { q: 'Как записаться на мастер-класс?', a: 'Нажмите «Записаться», выберите мастер-класс и оставьте телефон — мы перезвоним.' },
      { q: 'Можно оплатить материнским капиталом?', a: 'Да, годовой абонемент — маткапиталом или в рассрочку от центра.' },
      { q: 'Можно вернуть 13% налога?', a: 'Да, за обучение положен налоговый вычет. Подготовим документы.' },
      { q: 'Сколько длится курс программирования?', a: 'Каждый уровень — учебный год, в конце защита проекта и сертификат.' },
      { q: 'Где вы находитесь?', a: 'Калининград, ул. Краснооктябрьская, 17, БЦ «Парус», 6 этаж.' },
    ],
  },

  join: {
    title: 'Присоединяйтесь!',
    text: 'Оставьте заявку на пробное занятие — перезвоним и подберём удобное время.',
    formTitle: 'Пробное занятие',
  },

  footer: {
    copyright: 'Все права защищены, ИП Сорокина Оксана Николаевна',
    policyUrl: '/privacy',
  },
}
