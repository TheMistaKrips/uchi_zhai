import { useMemo, useState } from 'react'
import { joinStartsAt, splitStartsAt, uid } from './lib'
import { Area, Card, ColorField, DateTime, Grid, ImageField, Lines, ListEditor, Num, Select, Text, Toggle, useDraft, useField } from './ui'
import { formatWhen } from '../lib/format'
import { holidaysActive, isSeason } from '../lib/season'
import HeroMedia from '../components/HeroMedia'

const Titles = ({ base, accent = true, text = false }) => (
  <Grid>
    <Text path={`${base}.title`} label="Заголовок" />
    {accent && <Text path={`${base}.titleAccent`} label="Выделенная часть заголовка" hint="Показывается другим цветом" />}
    {text && <Area path={`${base}.text`} label="Текст под заголовком" className="md:col-span-2" />}
  </Grid>
)

// ——— Мастер-классы ———
export function MasterClasses() {
  const { draft, set } = useDraft()
  const items = draft.masterClasses.items
  const now = Date.now()
  const past = items.map((m, i) => ({ m, i })).filter(({ m }) => m.startsAt && new Date(m.startsAt).getTime() <= now)
  const repeat = (m) => {
    const d = new Date(Date.now() + 7 * 864e5).toLocaleDateString('en-CA', { timeZone: 'Europe/Kaliningrad' })
    const { time } = splitStartsAt(m.startsAt)
    set(['masterClasses', 'items'], [...items, { ...m, id: uid('mk'), startsAt: joinStartsAt(d, time) }])
  }
  return (
    <>
      <Card title="Как это работает" hint="Мастер-класс сам исчезает с сайта, когда наступает время его начала (по Калининграду). Чтобы провести его снова, нажмите «Повторить» в списке прошедших и поменяйте дату.">
        <Titles base="masterClasses" text />
        <Grid>
          <Text path="masterClasses.note" label="Плашка рядом с заголовком" />
          <Area path="masterClasses.empty" label="Текст, когда мастер-классов нет" rows={2} />
        </Grid>
      </Card>
      <Card title="Список мастер-классов">
        <ListEditor
          path="masterClasses.items"
          addLabel="+ Добавить мастер-класс"
          newItem={() => ({ id: uid('mk'), title: '', desc: '', startsAt: '', price: '', image: '/img/mk.svg' })}
          itemTitle={(m) => `${m.title || 'Новый мастер-класс'}${m.startsAt ? ' · ' + formatWhen(m.startsAt) : ''}${m.startsAt && new Date(m.startsAt).getTime() <= now ? ' (прошёл)' : ''}`}
        >
          {(p, m) => <MkFields p={p} m={m} />}
        </ListEditor>
      </Card>
      {past.length > 0 && (
        <Card title="Прошедшие" hint="Их уже не видно на сайте. Можно повторить или удалить.">
          {past.map(({ m }) => (
            <div key={m.id} className="flex flex-wrap items-center gap-3 rounded-[18px] bg-cloud p-3">
              <img src={m.image} alt="" className="h-12 w-12" />
              <span className="min-w-0 flex-1 text-[17px] font-bold">{m.title}<span className="block text-[15px] font-normal text-muted">{formatWhen(m.startsAt, { long: true })}</span></span>
              <button type="button" className="a-btn-sm" onClick={() => repeat(m)}>↻ Повторить через неделю</button>
            </div>
          ))}
        </Card>
      )}
    </>
  )
}

function MkFields({ p, m }) {
  const [, setStarts] = useField([...p, 'startsAt'])
  const { date, time } = splitStartsAt(m.startsAt)
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <Text path={[...p, 'title']} label="Название" placeholder="Например: Валяние «Овечка»" />
        <Area path={[...p, 'desc']} label="Короткое описание" rows={2} />
        <Grid>
          <DateTime date={date} time={time} onChange={(d, t) => setStarts(joinStartsAt(d || new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Kaliningrad' }), t))} label="Дата и время начала" />
          <Num path={[...p, 'price']} label="Цена, ₽" />
        </Grid>
        {!m.startsAt && <p className="m-0 rounded-2xl bg-[#FFF8E1] px-4 py-3 font-bold">Укажите дату, иначе мастер-класс не появится на сайте.</p>}
      </div>
      <ImageField path={[...p, 'image']} label="Картинка" />
    </div>
  )
}

// ——— Каникулы ———
export function Holidays() {
  const { draft } = useDraft()
  const h = draft.holidays
  const active = holidaysActive(h)
  return (
    <>
      <Card title="Показ на сайте" hint={active ? 'Сейчас блок виден на сайте.' : 'Сейчас блок скрыт.'}>
        <Toggle path="holidays.visible" label="Показывать блок каникул" hint="Большой баннер сразу после первого экрана" />
        <Toggle path="holidays.popup" label="Показывать всплывашку слева снизу" hint="Маленькое окошко, которое можно закрыть" />
        <Text path="holidays.hideAfter" type="date" label="Скрыть автоматически после" hint="После этой даты блок и всплывашка исчезнут сами. Можно оставить пустым." />
      </Card>
      <Card title="Текст">
        <Grid>
          <Text path="holidays.badge" label="Плашка" placeholder="Каникулы" />
          <Text path="holidays.dates" label="Даты" placeholder="4–8 января" />
          <Text path="holidays.time" label="Время" placeholder="8:30–18:30" />
          <Text path="holidays.course" label="Как подписать в заявке" hint="Это увидите вы в заявке и в Telegram" />
        </Grid>
        <Area path="holidays.title" label="Заголовок" rows={2} />
        <Area path="holidays.text" label="Текст под заголовком" rows={2} />
        <Grid>
          <div className="flex flex-col gap-4">
            <Text path="holidays.programTitle" label="Заголовок списка" />
            <Lines path="holidays.program" label="Программа" rows={5} />
          </div>
          <div className="flex flex-col gap-4">
            <Text path="holidays.educationTitle" label="Заголовок второго списка" />
            <Lines path="holidays.education" label="Образовательный блок" rows={4} />
          </div>
        </Grid>
        <Text path="holidays.food" label="Питание" />
        <Text path="holidays.button" label="Текст кнопки" />
      </Card>
      <Card title="Цена и бонус">
        <Toggle path="holidays.showPrice" label="Показывать цену" />
        {h.showPrice && (
          <Grid>
            <Text path="holidays.price" label="Цена" placeholder="Например: 15 000 ₽" />
            <Text path="holidays.priceNote" label="Подпись к цене" placeholder="за 5 дней" />
          </Grid>
        )}
        <Toggle path="holidays.showBonus" label="Показывать бонус" />
        {h.showBonus && <Text path="holidays.bonus" label="Текст бонуса" />}
      </Card>
      <Card title="Картинка">
        <ImageField path="holidays.image" label="" builtIn={false} hint="Лучше вертикальная афиша. Фото уменьшится автоматически." />
      </Card>
      <Card title="Всплывашка слева снизу">
        <Text path="holidays.popupTitle" label="Заголовок" />
        <Area path="holidays.popupText" label="Текст" rows={2} />
      </Card>
    </>
  )
}

// ——— Первый экран ———
export function Hero() {
  const { draft, set } = useDraft()
  const media = draft.hero.media || {}
  const winter = isSeason(draft.season)
  const setMedia = (patch) => set(['hero', 'media'], { ...media, ...patch })
  const types = [['robot', '🤖 Робот'], ['image', '🖼 Картинка'], ['lottie', '✨ Lottie-анимация']]
  return (
    <>
      <Card title="Что показывать слева" hint="Можно заменить робота на любую картинку или Lottie-анимацию и в любой момент вернуть робота.">
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_260px]">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {types.map(([k, label]) => (
                <button key={k} type="button" onClick={() => setMedia({ type: k })} className={`min-h-[52px] cursor-pointer rounded-full border-2 px-5 text-[17px] font-black ${(media.type || 'robot') === k ? 'border-ink bg-ink text-white' : 'border-line bg-white'}`}>{label}</button>
              ))}
            </div>
            {(media.type || 'robot') === 'robot' && (
              <Select path="hero.media.robot" label="Какой робот" hint="«По сезону»: в шарфе, пока включено зимнее оформление, в остальное время — обычный с бабочкой" options={[['auto', 'По сезону'], ['winter', 'Всегда зимний (в шарфе)'], ['regular', 'Всегда обычный (с бабочкой)']]} />
            )}
            {media.type === 'image' && <ImageField path="hero.media.image" label="Картинка" hint="PNG с прозрачным фоном смотрится лучше всего." />}
            {media.type === 'lottie' && <ImageField path="hero.media.lottie" label="Файл анимации" kind="lottie" builtIn={false} accept=".json,.lottie,application/json" hint="Файл .json или .lottie (например, с lottiefiles.com), до 3 МБ." />}
            {media.type && media.type !== 'robot' && (
              <button type="button" className="a-btn a-btn-light self-start" onClick={() => setMedia({ type: 'robot' })}>🤖 Оставить робота</button>
            )}
          </div>
          <div className="rounded-[22px] bg-cloud p-3">
            <span className="mb-1 block text-center text-[14px] font-black text-muted">Так будет на сайте</span>
            <HeroMedia key={JSON.stringify(media)} media={media} winter={winter} className="mx-auto w-full max-w-[240px]" />
          </div>
        </div>
      </Card>
      <Card title="Тексты">
        <Text path="hero.tag" label="Плашка над заголовком" />
        <Grid cols={3}>
          <Text path="hero.titleTop" label="Заголовок: начало (красным)" />
          <Text path="hero.titleMiddle" label="Середина (чёрным)" />
          <Text path="hero.titleAccent" label="Конец (красным)" />
        </Grid>
        <Area path="hero.text" label="Текст" rows={3} />
        <Grid>
          <Text path="hero.primaryCta" label="Красная кнопка" hint="Открывает окно записи" />
          <Text path="hero.secondaryCta" label="Белая кнопка" hint="Ведёт к направлениям" />
        </Grid>
        <Lines path="hero.pills" label="Плашки под кнопками" rows={6} />
      </Card>
    </>
  )
}

// ——— Программирование ———
export function Programming() {
  const { draft, set } = useDraft()
  const levels = draft.programming.levels
  const [sel, setSel] = useState(0)
  const i = Math.min(sel, levels.length - 1)
  const lv = levels[i]
  const addLevel = () => {
    set(['programming', 'levels'], [...levels, { id: uid('lvl'), name: 'Новый уровень', about: '', duration: 'учебный год', age: '', price: '', modules: [] }])
    setSel(levels.length)
  }
  return (
    <>
      <Card title="Заголовок блока">
        <Titles base="programming" text />
        <Select path="programming.defaultLevel" label="Какой уровень открыт сразу" options={levels.map((l) => [l.id, l.name])} />
      </Card>
      <div className="flex flex-wrap gap-2">
        {levels.map((l, k) => (
          <button key={l.id} type="button" onClick={() => setSel(k)} className={`min-h-[56px] cursor-pointer rounded-full border-2 px-6 text-[18px] font-black ${k === i ? 'border-ink bg-ink text-white' : 'border-line bg-white'}`}>{l.name || 'Без названия'}</button>
        ))}
        <button type="button" onClick={addLevel} className="min-h-[56px] cursor-pointer rounded-full border-2 border-dashed border-[#c4c5cf] bg-transparent px-5 text-[18px] font-black">+ Уровень</button>
      </div>
      {lv && (
        <>
          <Card title={`Уровень ${lv.name}`} right={<DeleteLevel i={i} onDone={() => setSel(0)} />}>
            <Grid cols={4}>
              <Text path={['programming', 'levels', i, 'name']} label="Название" />
              <Text path={['programming', 'levels', i, 'age']} label="Возраст" placeholder="Например: 10–12 лет" hint="Пусто = «уточняйте»" />
              <Text path={['programming', 'levels', i, 'price']} label="Цена" placeholder="Например: 5 900 ₽ в месяц" hint="Пусто = «уточняйте»" />
              <Text path={['programming', 'levels', i, 'duration']} label="Длительность" />
            </Grid>
            <Area path={['programming', 'levels', i, 'about']} label="Описание уровня" rows={2} />
          </Card>
          <Card title={`Модули уровня ${lv.name}`} hint="Если модулей нет, на сайте будет «Программа скоро появится».">
            <ListEditor
              key={lv.id}
              path={['programming', 'levels', i, 'modules']}
              addLabel="+ Добавить модуль"
              newItem={() => ({ name: '', tag: `Модуль ${lv.modules.length + 1}`, items: [], image: '/img/soon.svg' })}
              itemTitle={(m) => m.name || 'Новый модуль'}
            >
              {(p) => (
                <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                  <div className="flex flex-col gap-4">
                    <Grid>
                      <Text path={[...p, 'name']} label="Название" />
                      <Text path={[...p, 'tag']} label="Подпись сверху" hint="Например: «Модуль 1» или «9 уроков»" />
                    </Grid>
                    <Lines path={[...p, 'items']} label="Что изучим" rows={3} />
                  </div>
                  <ImageField path={[...p, 'image']} />
                </div>
              )}
            </ListEditor>
          </Card>
        </>
      )}
    </>
  )
}

function DeleteLevel({ i, onDone }) {
  const { draft, set } = useDraft()
  const levels = draft.programming.levels
  const [confirming, setConfirming] = useState(false)
  if (levels.length <= 1) return null
  const del = () => {
    const next = levels.filter((_, k) => k !== i)
    set(['programming', 'levels'], next)
    if (!next.some((l) => l.id === draft.programming.defaultLevel)) set(['programming', 'defaultLevel'], next[0].id)
    setConfirming(false)
    onDone()
  }
  return confirming ? (
    <div className="flex flex-wrap items-center gap-2">
      <b>Удалить уровень со всеми модулями?</b>
      <button type="button" className="a-btn-sm" onClick={() => setConfirming(false)}>Нет</button>
      <button type="button" className="a-btn-sm a-btn-sm-red" onClick={del}>Да, удалить</button>
    </div>
  ) : (
    <button type="button" className="a-btn-sm a-btn-sm-red" onClick={() => setConfirming(true)}>Удалить уровень</button>
  )
}

// ——— Направления ———
export function Directions() {
  return (
    <>
      <Card title="Заголовок блока"><Titles base="directions" text /></Card>
      <Card title="Большая карточка «Программирование»">
        <Grid>
          <Text path="directions.featured.badge" label="Плашка" />
          <Text path="directions.featured.title" label="Название" />
          <Area path="directions.featured.text" label="Текст" rows={2} />
          <Text path="directions.featured.button" label="Кнопка" />
        </Grid>
        <ImageField path="directions.featured.image" />
      </Card>
      <Card title="Карточки направлений" hint="Нажатие на карточку открывает запись на это направление.">
        <ListEditor
          path="directions.items"
          addLabel="+ Добавить направление"
          newItem={() => ({ id: uid('dir'), name: '', desc: '', image: '/img/soon.svg', bg: '#F6F6F8' })}
          itemTitle={(d) => d.name || 'Новое направление'}
        >
          {(p) => (
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="flex flex-col gap-4">
                <Text path={[...p, 'name']} label="Название" />
                <Area path={[...p, 'desc']} label="Описание" rows={2} />
                <ColorField path={[...p, 'bg']} />
              </div>
              <ImageField path={[...p, 'image']} />
            </div>
          )}
        </ListEditor>
      </Card>
      <Card title="Варианты в окне записи" hint="Из этого списка родитель выбирает, что интересно ребёнку.">
        <Lines path="courseOptions" label="Курсы" rows={8} />
      </Card>
    </>
  )
}

// ——— Новый курс ———
export function Promo() {
  const { draft } = useDraft()
  return (
    <>
      <Card title="Показ">
        <Toggle path="promo.visible" label="Показывать блок «Новый курс»" hint="Красный блок в разделе «О центре»" />
      </Card>
      {draft.promo.visible && (
        <>
          <Card title="Текст и картинка">
            <Grid>
              <Text path="promo.badge" label="Плашка" />
              <Text path="promo.title" label="Название курса" />
            </Grid>
            <Area path="promo.text" label="Описание" rows={3} />
            <Grid>
              <Text path="promo.button" label="Текст кнопки" />
              <Text path="promo.course" label="Как подписать в заявке" />
            </Grid>
            <ImageField path="promo.image" />
          </Card>
          <Card title="Цены">
            <ListEditor path="promo.prices" addLabel="+ Добавить цену" newItem={{ label: '', value: '', strike: false, highlight: false }} itemTitle={(p) => p.label || 'Новая цена'} max={4}>
              {(p) => (
                <div className="flex flex-col gap-3">
                  <Grid>
                    <Text path={[...p, 'label']} label="Подпись" placeholder="Для новых учеников" />
                    <Text path={[...p, 'value']} label="Цена" placeholder="8 000 ₽" />
                  </Grid>
                  <Grid>
                    <Toggle path={[...p, 'strike']} label="Зачеркнуть" hint="Старая цена" />
                    <Toggle path={[...p, 'highlight']} label="Выделить белым" hint="Главная цена" />
                  </Grid>
                </div>
              )}
            </ListEditor>
          </Card>
        </>
      )}
    </>
  )
}

// ——— Преподаватели ———
export function Teachers() {
  return (
    <>
      <Card title="Заголовок">
        <Text path="teachers.title" label="Заголовок блока" />
        <Num path="teachers.placeholders" label="Сколько заглушек показывать, пока нет преподавателей" min={0} max={8} />
      </Card>
      <Card title="Преподаватели">
        <ListEditor path="teachers.items" addLabel="+ Добавить преподавателя" newItem={() => ({ id: uid('t'), name: '', role: '', about: '', photo: '' })} itemTitle={(t) => t.name || 'Новый преподаватель'} empty="Пока никого нет — на сайте показываются аккуратные заглушки.">
          {(p) => (
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="flex flex-col gap-4">
                <Text path={[...p, 'name']} label="Имя" />
                <Text path={[...p, 'role']} label="Что ведёт" placeholder="Программирование, Scratch и Python" />
                <Area path={[...p, 'about']} label="Пара слов о преподавателе" rows={3} />
              </div>
              <ImageField path={[...p, 'photo']} label="Фото" builtIn={false} hint="Квадратное фото смотрится лучше всего." />
            </div>
          )}
        </ListEditor>
      </Card>
    </>
  )
}

// ——— Фото и отзывы ———
export function Life() {
  return (
    <>
      <Card title="Фото с занятий">
        <Titles base="gallery" />
        <Grid>
          <Text path="gallery.link.label" label="Текст ссылки" />
          <Text path="gallery.link.url" label="Ссылка" />
        </Grid>
        <Text path="gallery.placeholderText" label="Красная плашка в конце галереи" />
        <ListEditor path="gallery.items" addLabel="+ Добавить фото" newItem={{ photo: '', image: '/img/mk.svg', bg: '#FFF0EE' }} itemTitle={(g, i) => (g.photo ? `Фото ${i + 1}` : `Иллюстрация ${i + 1}`)}>
          {(p) => (
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <ImageField path={[...p, 'photo']} label="Фото" builtIn={false} hint="Если фото нет, показывается иллюстрация справа." />
              <div className="flex flex-col gap-4">
                <Select path={[...p, 'size']} label="Размер" options={[['', 'Обычный'], ['big', 'Большой квадрат'], ['wide', 'Широкий']]} />
                <ImageField path={[...p, 'image']} label="Иллюстрация (если нет фото)" allowEmpty={false} />
                <ColorField path={[...p, 'bg']} />
              </div>
            </div>
          )}
        </ListEditor>
      </Card>
      <Card title="Отзывы родителей">
        <Titles base="reviews" />
        <Num path="reviews.placeholders" label="Сколько заглушек показывать, пока нет отзывов" min={0} max={6} />
        <ListEditor path="reviews.items" addLabel="+ Добавить отзыв" newItem={() => ({ id: uid('r'), name: '', child: '', text: '' })} itemTitle={(r) => r.name || 'Новый отзыв'}>
          {(p) => (
            <>
              <Grid>
                <Text path={[...p, 'name']} label="Кто написал" placeholder="Мама Алины" />
                <Text path={[...p, 'child']} label="Подпись" placeholder="Программирование, 9 лет" />
              </Grid>
              <Area path={[...p, 'text']} label="Текст отзыва" rows={4} />
            </>
          )}
        </ListEditor>
      </Card>
    </>
  )
}

// ——— Вопросы ———
export function Faq() {
  return (
    <>
      <Card title="Заголовок"><Titles base="faq" /></Card>
      <Card title="Вопросы и ответы">
        <ListEditor path="faq.items" addLabel="+ Добавить вопрос" newItem={{ q: '', a: '' }} itemTitle={(f) => f.q || 'Новый вопрос'}>
          {(p) => (
            <>
              <Text path={[...p, 'q']} label="Вопрос" />
              <Area path={[...p, 'a']} label="Ответ" rows={3} />
            </>
          )}
        </ListEditor>
      </Card>
    </>
  )
}

// ——— О центре ———
export function About() {
  return (
    <>
      <Card title="Как мы учим — шаги">
        <Titles base="about" />
        <ListEditor path="about.steps" addLabel="+ Добавить шаг" newItem={{ title: '', text: '' }} itemTitle={(s) => s.title || 'Новый шаг'} max={6}>
          {(p) => (<Grid><Text path={[...p, 'title']} label="Заголовок" /><Area path={[...p, 'text']} label="Текст" rows={2} /></Grid>)}
        </ListEditor>
      </Card>
      <Card title="Блок «Живые уроки»">
        <Grid>
          <Text path="about.live.badge" label="Плашка" />
          <Text path="about.live.title" label="Заголовок" />
          <Text path="about.live.titleAccent" label="Выделенная часть" />
          <Text path="about.live.text" label="Текст" />
          <Text path="about.live.author" label="Подпись" />
          <Text path="about.live.source" label="Откуда цитата" />
        </Grid>
        <Lines path="about.live.chips" label="Слова-плашки" rows={3} />
      </Card>
      <Card title="Преимущества">
        <ListEditor path="about.perks" addLabel="+ Добавить" newItem={{ icon: '★', title: '', text: '' }} itemTitle={(s) => s.title || 'Новое преимущество'} max={8}>
          {(p) => (
            <div className="grid gap-4 md:grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)]">
              <Text path={[...p, 'icon']} label="Значок" hint="Символ или эмодзи" />
              <Text path={[...p, 'title']} label="Заголовок" />
              <Text path={[...p, 'text']} label="Текст" />
            </div>
          )}
        </ListEditor>
      </Card>
      <Card title="Блок «Присоединяйтесь!» с формой">
        <Grid>
          <Text path="join.title" label="Заголовок" />
          <Text path="join.formTitle" label="Заголовок формы" />
        </Grid>
        <Area path="join.text" label="Текст" rows={2} />
      </Card>
    </>
  )
}

// ——— Контакты ———
export function Contacts() {
  return (
    <>
      <Card title="Телефоны">
        <ListEditor path="contacts.phones" addLabel="+ Добавить телефон" newItem={{ label: 'Телефон', value: '' }} itemTitle={(p) => p.value || 'Новый телефон'} max={4}>
          {(p) => (<Grid><Text path={[...p, 'value']} label="Номер" placeholder="+7 906 218-06-70" /><Text path={[...p, 'label']} label="Подпись" /></Grid>)}
        </ListEditor>
      </Card>
      <Card title="Адрес">
        <Text path="contacts.address" label="Адрес" />
      </Card>
      <Card title="Мессенджеры и соцсети" hint="«Что показать» — текст на кнопке, «Ссылка» — куда она ведёт.">
        {[['telegram', 'Telegram'], ['channel', 'Telegram-канал'], ['max', 'Мессенджер Max'], ['instagram', 'Instagram']].map(([k, name]) => (
          <div key={k} className="rounded-[20px] border-2 border-line p-4">
            <b className="mb-3 block text-[17px]">{name}</b>
            <Grid cols={3}>
              <Text path={`contacts.${k}.label`} label="Подпись" />
              <Text path={`contacts.${k}.value`} label="Что показать" />
              <Text path={`contacts.${k}.url`} label="Ссылка" placeholder="https://" />
            </Grid>
          </div>
        ))}
      </Card>
    </>
  )
}

// ——— Настройки ———
export function Settings() {
  const { draft } = useDraft()
  const winterNow = useMemo(() => isSeason(draft.season), [draft.season])
  return (
    <>
      <Card title="Зимнее оформление" hint={`Снег, гирлянда и еловые ветки. Сейчас ${winterNow ? 'включено' : 'выключено'}.`}>
        <Toggle path="season.enabled" label="Включать зимнее оформление" />
        <Grid>
          <Text path="season.from" label="С какого дня (ММ-ДД)" placeholder="12-01" hint="Например, 12-01 — с 1 декабря" />
          <Text path="season.to" label="По какой день (ММ-ДД)" placeholder="02-28" hint="Например, 02-28 — по 28 февраля" />
        </Grid>
      </Card>
      <Card title="Окно записи" hint="Окно «Запись на мастер-класс» само открывается один раз за визит.">
        <Num path="popup.delaySeconds" label="Через сколько секунд открывать" hint="0 — не открывать само" min={0} max={120} />
      </Card>
      <Card title="Подвал сайта">
        <Text path="footer.copyright" label="Строка внизу" />
      </Card>
    </>
  )
}

