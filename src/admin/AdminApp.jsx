import { useCallback, useEffect, useMemo, useState } from 'react'
import { defaultContent } from '../data/content'
import { merge } from '../data/ContentContext'
import { api, setIn } from './lib'
import { ConfirmProvider, DraftContext, ToastProvider, useConfirm, useToast } from './ui'
import { Dashboard, Leads } from './Leads'
import * as S from './sections'

const SECTIONS = [
  { id: 'dashboard', icon: '📊', label: 'Главная', el: Dashboard, live: true },
  { id: 'leads', icon: '📥', label: 'Заявки', el: Leads, live: true },
  { id: 'mk', icon: '🎨', label: 'Мастер-классы', el: S.MasterClasses },
  { id: 'holidays', icon: '🎄', label: 'Каникулы', el: S.Holidays },
  { id: 'hero', icon: '🤖', label: 'Первый экран', el: S.Hero },
  { id: 'code', icon: '💻', label: 'Программирование', el: S.Programming },
  { id: 'dirs', icon: '📚', label: 'Направления', el: S.Directions },
  { id: 'promo', icon: '⭐', label: 'Блок «Новый курс»', el: S.Promo },
  { id: 'teachers', icon: '👩‍🏫', label: 'Преподаватели', el: S.Teachers },
  { id: 'life', icon: '📷', label: 'Фото и отзывы', el: S.Life },
  { id: 'faq', icon: '❓', label: 'Вопросы и ответы', el: S.Faq },
  { id: 'about', icon: '🏫', label: 'О центре', el: S.About },
  { id: 'contacts', icon: '📞', label: 'Контакты', el: S.Contacts },
  { id: 'settings', icon: '⚙️', label: 'Настройки', el: S.Settings },
]

const stable = (o) => JSON.stringify(o)

export default function AdminApp() {
  useEffect(() => {
    document.title = 'Управление сайтом — УчиЗнай'
    let m = document.querySelector('meta[name=robots]')
    if (!m) { m = document.createElement('meta'); m.name = 'robots'; document.head.appendChild(m) }
    m.content = 'noindex, nofollow'
  }, [])
  return (
    <ToastProvider>
      <ConfirmProvider>
        <Admin />
      </ConfirmProvider>
    </ToastProvider>
  )
}

function Admin() {
  const [auth, setAuth] = useState(null) // null = проверяем
  const [draft, setDraft] = useState(null)
  const [saved, setSaved] = useState('')
  const [loadError, setLoadError] = useState('')

  const loadAuth = useCallback(() => api('auth').then(setAuth).catch((e) => setAuth({ authed: false, error: e.message })), [])
  useEffect(() => { loadAuth() }, [loadAuth])

  const loadContent = useCallback(async () => {
    setLoadError('')
    try {
      const data = await api('content')
      const full = merge(defaultContent, data || {})
      delete full.updatedAt
      setDraft(full)
      setSaved(stable(full))
    } catch (e) {
      setLoadError(e.message)
    }
  }, [])
  useEffect(() => { if (auth?.authed && !draft) loadContent() }, [auth, draft, loadContent])

  if (!auth) return <Splash text="Загрузка…" />
  if (!auth.authed) return <Login auth={auth} onDone={setAuth} />
  if (loadError) return <Splash text={loadError} action={<button className="a-btn" onClick={loadContent}>Попробовать ещё раз</button>} />
  if (!draft) return <Splash text="Загружаем данные сайта…" />
  return <Shell auth={auth} setAuth={setAuth} draft={draft} setDraft={setDraft} saved={saved} setSaved={setSaved} />
}

function Splash({ text, action }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-cloud p-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <img src="/img/logo.jpg" alt="" className="h-20 w-20 rounded-full" />
        <p className="m-0 text-[18px] font-bold">{text}</p>
        {action}
      </div>
    </div>
  )
}

function Login({ auth, onDone, overlay = false }) {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState(auth?.configured === false ? 'Вход ещё не настроен: на сервере не заданы ADMIN_PHONE и ADMIN_PASSWORD.' : '')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setErr('')
    try {
      onDone(await api('auth', { method: 'POST', body: { action: 'login', phone, password } }))
    } catch (e2) {
      setErr(e2.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className={`${overlay ? 'fixed inset-0 z-[90] bg-ink/60' : 'min-h-dvh bg-brand'} grid place-items-center p-4`}>
      <form onSubmit={submit} className="flex w-full max-w-[440px] flex-col gap-4 rounded-[32px] bg-white p-7 shadow-2xl md:p-9">
        <div className="flex items-center gap-3">
          <img src="/img/logo.jpg" alt="" className="h-14 w-14 rounded-full" />
          <div>
            <h1 className="font-display text-[24px] leading-tight">Вход</h1>
            <p className="m-0 text-[15px] text-muted">{overlay ? 'Время входа истекло. Войдите снова — изменения не потеряются.' : 'Управление сайтом «УчиЗнай»'}</p>
          </div>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-[16px] font-black">Телефон</span>
          <input className="a-input" type="tel" inputMode="tel" autoComplete="username" placeholder="+7 ___ ___-__-__" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[16px] font-black">Пароль</span>
          <input className="a-input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {err && <p role="alert" className="m-0 rounded-2xl bg-brand-soft px-4 py-3 text-[16px] font-bold text-brand-dark">{err}</p>}
        <button className="a-btn w-full" disabled={busy || !phone || !password}>{busy ? 'Входим…' : 'Войти'}</button>
        {!overlay && <a href="/" className="text-center text-[16px] font-bold text-muted">← На сайт</a>}
      </form>
    </div>
  )
}

function Shell({ auth, setAuth, draft, setDraft, saved, setSaved }) {
  const toast = useToast()
  const confirm = useConfirm()
  const [section, setSection] = useState(() => (SECTIONS.some((s) => s.id === location.hash.slice(1)) ? location.hash.slice(1) : 'dashboard'))
  const [saving, setSaving] = useState(false)
  const [menu, setMenu] = useState(false)
  const [relogin, setRelogin] = useState(false)
  const dirty = useMemo(() => stable(draft) !== saved, [draft, saved])

  useEffect(() => {
    const onHash = () => { const h = location.hash.slice(1); if (SECTIONS.some((s) => s.id === h)) setSection(h) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    if (!dirty) return
    const warn = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const go = (id) => { setSection(id); setMenu(false); history.replaceState(null, '', '#' + id); window.scrollTo(0, 0) }
  const set = useCallback((path, value) => setDraft((d) => setIn(d, path, value)), [setDraft])

  const save = async () => {
    setSaving(true)
    try {
      await api('content', { method: 'PUT', body: draft })
      setSaved(stable(draft))
      try { localStorage.setItem('uz_content', JSON.stringify(draft)) } catch { /* ignore */ }
      toast('Сохранено! Изменения уже на сайте')
    } catch (e) {
      if (e.status === 401) setRelogin(true)
      else toast(e.message, 'error')
    } finally {
      setSaving(false)
    }
  }
  const undo = async () => {
    if (await confirm({ title: 'Отменить изменения?', text: 'Всё, что вы поменяли после последнего сохранения, вернётся как было.', yes: 'Да, отменить', no: 'Нет' })) {
      setDraft(JSON.parse(saved))
    }
  }
  const logout = async () => {
    if (dirty && !(await confirm({ title: 'Выйти без сохранения?', text: 'Есть несохранённые изменения, они пропадут.', yes: 'Выйти' }))) return
    await api('auth', { method: 'POST', body: { action: 'logout' } }).catch(() => {})
    setAuth({ ...auth, authed: false })
  }

  const cur = SECTIONS.find((s) => s.id === section) || SECTIONS[0]
  const El = cur.el

  return (
    <DraftContext.Provider value={{ draft, set, setDraft, auth, go }}>
      <div className="min-h-dvh bg-cloud text-ink">
        <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-line bg-white px-4 py-3 md:px-6">
          <button type="button" className="a-btn-sm whitespace-nowrap lg:hidden" onClick={() => setMenu((m) => !m)} aria-expanded={menu}>☰ Разделы</button>
          <a href="#dashboard" onClick={(e) => { e.preventDefault(); go('dashboard') }} className="flex items-center gap-2.5 no-underline">
            <img src="/img/logo.jpg" alt="" className="h-10 w-10 rounded-full" />
            <b className="hidden text-[18px] sm:inline">Управление сайтом</b>
          </a>
          <div className="ml-auto flex items-center gap-2">
            <a href="/" target="_blank" rel="noreferrer" className="a-btn-sm inline-flex items-center whitespace-nowrap no-underline"><span className="hidden sm:inline">Открыть сайт</span><span className="sm:hidden">Сайт</span>&nbsp;↗</a>
            <button type="button" className="a-btn-sm" onClick={logout}>Выйти</button>
          </div>
        </header>

        <div className="mx-auto grid max-w-[1400px] gap-6 px-3 py-5 md:px-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <nav className={`${menu ? 'block' : 'hidden'} lg:block`}>
            <ul className="m-0 flex list-none flex-col gap-1 rounded-[24px] bg-white p-2 lg:sticky lg:top-[84px]">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => go(s.id)} className={`flex w-full cursor-pointer items-center gap-3 rounded-[16px] border-0 px-4 py-3 text-left text-[17px] font-extrabold ${s.id === section ? 'bg-brand text-white' : 'bg-transparent text-ink hover:bg-cloud'}`}>
                    <span className="text-[20px]" aria-hidden>{s.icon}</span>{s.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <main className="flex min-w-0 flex-col gap-5 pb-32">
            <h1 className="font-display text-[30px] md:text-[38px]">{cur.icon} {cur.label}</h1>
            <El />
          </main>
        </div>

        {dirty && (
          <div className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-[#ffd6d3] bg-white/95 px-4 py-3 shadow-[0_-10px_30px_rgba(0,0,0,.12)] backdrop-blur">
            <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3">
              <span className="flex-1 text-[17px] font-black text-brand-dark">● Есть несохранённые изменения</span>
              <button type="button" className="a-btn a-btn-light" onClick={undo} disabled={saving}>Отменить</button>
              <button type="button" className="a-btn a-btn-green" onClick={save} disabled={saving}>{saving ? 'Сохраняем…' : '✓ Сохранить'}</button>
            </div>
          </div>
        )}
        {relogin && <Login overlay auth={auth} onDone={(a) => { setAuth(a); setRelogin(false); toast('Вы снова вошли. Нажмите «Сохранить» ещё раз') }} />}
      </div>
    </DraftContext.Provider>
  )
}
