import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { builtInImages, getIn, toPath, uploadFile } from './lib'

// ——— Черновик контента: все поля пишут в него, «Сохранить» отправляет на сервер ———
export const DraftContext = createContext(null)
export const useDraft = () => useContext(DraftContext)
export function useField(path) {
  const { draft, set } = useDraft()
  const p = toPath(path)
  return [getIn(draft, p), (v) => set(p, v)]
}

// ——— Вопрос «Вы уверены?» ———
const ConfirmContext = createContext(() => Promise.resolve(false))
export const useConfirm = () => useContext(ConfirmContext)
export function ConfirmProvider({ children }) {
  const [q, setQ] = useState(null)
  const confirm = useCallback((opts) => new Promise((resolve) => setQ({ ...opts, resolve })), [])
  const done = (v) => { q?.resolve(v); setQ(null) }
  useEffect(() => {
    if (!q) return
    const onKey = (e) => e.key === 'Escape' && done(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {q && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-ink/60 p-4" onClick={() => done(false)}>
          <div role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()} className="w-full max-w-[440px] rounded-[28px] bg-white p-7 text-center shadow-2xl">
            <h3 className="font-display text-[24px] leading-tight">{q.title}</h3>
            {q.text && <p className="mt-3 mb-0 text-[17px] text-muted">{q.text}</p>}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
              <button type="button" className="a-btn a-btn-light" onClick={() => done(false)} autoFocus>{q.no || 'Нет, оставить'}</button>
              <button type="button" className="a-btn a-btn-red" onClick={() => done(true)}>{q.yes || 'Да, удалить'}</button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  )
}

// ——— Всплывающее сообщение «Сохранено» ———
const ToastContext = createContext(() => {})
export const useToast = () => useContext(ToastContext)
export function ToastProvider({ children }) {
  const [t, setT] = useState(null)
  const timer = useRef()
  const show = useCallback((text, kind = 'ok') => {
    setT({ text, kind, id: Date.now() })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setT(null), kind === 'error' ? 6000 : 2800)
  }, [])
  return (
    <ToastContext.Provider value={show}>
      {children}
      {t && (
        <div role="status" key={t.id} className={`a-toast fixed top-4 left-1/2 z-[110] -translate-x-1/2 rounded-full px-6 py-3.5 text-[17px] font-extrabold text-white shadow-xl ${t.kind === 'error' ? 'bg-brand' : 'bg-[#1f9d4d]'}`}>
          {t.kind === 'error' ? '⚠ ' : '✓ '}{t.text}
        </div>
      )}
    </ToastContext.Provider>
  )
}

// ——— Оформление ———
export function Card({ title, hint, children, className = '', right }) {
  return (
    <section className={`rounded-[26px] bg-white p-5 md:p-7 ${className}`}>
      {(title || right) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-[22px] font-black md:text-[24px]">{title}</h2>}
            {hint && <p className="mt-1 mb-0 text-[16px] text-muted">{hint}</p>}
          </div>
          {right}
        </div>
      )}
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}

export const Grid = ({ children, cols = 2 }) => (
  <div className={`grid gap-4 ${cols === 3 ? 'md:grid-cols-3' : cols === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-2'}`}>{children}</div>
)

function Label({ label, hint, children, className = '' }) {
  return (
    <label className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      {label && <span className="text-[16px] font-black">{label}</span>}
      {children}
      {hint && <span className="text-[14px] text-muted">{hint}</span>}
    </label>
  )
}

// ——— Поля ———
export function Text({ path, label, hint, placeholder, type = 'text', className = '' }) {
  const [v, set] = useField(path)
  return (
    <Label label={label} hint={hint} className={className}>
      <input className="a-input" type={type} value={v ?? ''} placeholder={placeholder} onChange={(e) => set(e.target.value)} />
    </Label>
  )
}

export function Area({ path, label, hint, placeholder, rows = 3, className = '' }) {
  const [v, set] = useField(path)
  return (
    <Label label={label} hint={hint} className={className}>
      <textarea className="a-input a-area" rows={rows} value={v ?? ''} placeholder={placeholder} onChange={(e) => set(e.target.value)} />
    </Label>
  )
}

export function Num({ path, label, hint, min = 0, max, step = 1, className = '' }) {
  const [v, set] = useField(path)
  return (
    <Label label={label} hint={hint} className={className}>
      <input className="a-input" type="number" inputMode="numeric" min={min} max={max} step={step} value={v ?? ''} onChange={(e) => set(e.target.value === '' ? '' : Number(e.target.value))} />
    </Label>
  )
}

export function Select({ path, label, hint, options, className = '' }) {
  const [v, set] = useField(path)
  return (
    <Label label={label} hint={hint} className={className}>
      <select className="a-input" value={v ?? ''} onChange={(e) => set(e.target.value)}>
        {options.map(([val, text]) => <option key={val} value={val}>{text}</option>)}
      </select>
    </Label>
  )
}

export function Toggle({ path, label, hint, invert = false }) {
  const [raw, set] = useField(path)
  const on = invert ? !raw : !!raw
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => set(invert ? on : !on)} className="flex w-full cursor-pointer items-center gap-4 rounded-[20px] border-2 border-line bg-white px-4 py-3 text-left hover:border-[#c9c9d2]">
      <span className={`relative h-9 w-[62px] flex-none rounded-full transition-colors ${on ? 'bg-[#1f9d4d]' : 'bg-[#cfcfd6]'}`}>
        <span className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all ${on ? 'left-[30px]' : 'left-1'}`} />
      </span>
      <span className="min-w-0">
        <span className="block text-[17px] font-black">{label}</span>
        {hint && <span className="block text-[14px] text-muted">{hint}</span>}
      </span>
      <span className={`ml-auto flex-none text-[15px] font-black ${on ? 'text-[#1f9d4d]' : 'text-muted'}`}>{on ? 'Вкл.' : 'Выкл.'}</span>
    </button>
  )
}

// Список строк: каждая строка — отдельный пункт
export function Lines({ path, label, hint = 'Каждый пункт — с новой строки', rows = 4, className = '' }) {
  const [v, set] = useField(path)
  const [text, setText] = useState((v || []).join('\n'))
  const own = useRef(false)
  useEffect(() => {
    if (own.current) { own.current = false; return }
    setText((v || []).join('\n'))
  }, [v])
  const change = (t) => {
    setText(t)
    own.current = true
    set(t.split('\n').map((s) => s.trim()).filter(Boolean))
  }
  return (
    <Label label={label} hint={hint} className={className}>
      <textarea className="a-input a-area" rows={rows} value={text} onChange={(e) => change(e.target.value)} />
    </Label>
  )
}

// Дата и время мастер-класса и т.п. (значения хранит родитель)
export function DateTime({ date, time, onChange, label = 'Когда' }) {
  return (
    <Label label={label}>
      <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-2">
        <input className="a-input" type="date" value={date} onChange={(e) => onChange(e.target.value, time)} />
        <input className="a-input" type="time" value={time} onChange={(e) => onChange(date, e.target.value)} />
      </div>
    </Label>
  )
}

// ——— Картинка: загрузить свою или выбрать готовую ———
export function ImageField({ path, label = 'Картинка', hint, builtIn = true, accept = 'image/*', kind = 'image', allowEmpty = true, previewBg = '#F6F6F8' }) {
  const [v, set] = useField(path)
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const [pick, setPick] = useState(false)
  const input = useRef()

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      const url = await uploadFile(file)
      set(url)
      toast('Файл загружен. Не забудьте нажать «Сохранить»')
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {label && <span className="text-[16px] font-black">{label}</span>}
      <div className="flex flex-wrap items-center gap-3">
        <div className="grid h-[110px] w-[110px] flex-none place-items-center overflow-hidden rounded-[20px] border-2 border-line" style={{ background: previewBg }}>
          {v ? (kind === 'lottie' ? <span className="px-2 text-center text-[13px] font-black">Анимация загружена</span> : <img src={v} alt="" className="h-full w-full object-contain" />) : <span className="text-[13px] font-bold text-muted">нет</span>}
        </div>
        <div className="flex flex-col gap-2">
          <button type="button" className="a-btn a-btn-dark" onClick={() => input.current?.click()} disabled={busy}>{busy ? 'Загружаем…' : kind === 'lottie' ? 'Загрузить анимацию' : 'Загрузить фото'}</button>
          <div className="flex flex-wrap gap-2">
            {builtIn && <button type="button" className="a-btn-sm" onClick={() => setPick((p) => !p)}>Выбрать из готовых</button>}
            {allowEmpty && v && <button type="button" className="a-btn-sm" onClick={() => set('')}>Убрать</button>}
          </div>
        </div>
        <input ref={input} type="file" accept={accept} className="hidden" onChange={onFile} />
      </div>
      {hint && <span className="text-[14px] text-muted">{hint}</span>}
      {pick && (
        <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(72px,1fr))] gap-2 rounded-[20px] bg-cloud p-3">
          {builtInImages.map((src) => (
            <button key={src} type="button" onClick={() => { set(src); setPick(false) }} className={`grid aspect-square cursor-pointer place-items-center rounded-2xl border-2 bg-white p-1 ${v === src ? 'border-brand' : 'border-transparent hover:border-line'}`}>
              <img src={src} alt="" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// Мягкие цвета фона карточек
const SOFT = ['#FFF0EE', '#FFF7E0', '#EAF4FF', '#F4EEFF', '#E8FAF7', '#EEF8F0', '#FFF4EA', '#F6F6F8', '#141414']
export function ColorField({ path, label = 'Цвет фона' }) {
  const [v, set] = useField(path)
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[16px] font-black">{label}</span>
      <div className="flex flex-wrap gap-2">
        {SOFT.map((c) => (
          <button key={c} type="button" aria-label={c} onClick={() => set(c)} className={`h-11 w-11 cursor-pointer rounded-full border-[3px] ${v === c ? 'border-brand' : 'border-line'}`} style={{ background: c }} />
        ))}
      </div>
    </div>
  )
}

// ——— Список карточек: добавить, переставить, удалить ———
export function ListEditor({ path, newItem, addLabel = '+ Добавить', itemTitle, deleteText, children, empty = 'Пока ничего нет.', max }) {
  const [items = [], set] = useField(path)
  const confirm = useConfirm()
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= items.length) return
    const copy = [...items]
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
    set(copy)
  }
  const remove = async (i) => {
    const name = itemTitle?.(items[i], i)
    const ok = await confirm({ title: name ? `Удалить «${name}»?` : 'Удалить этот пункт?', text: deleteText || 'Он пропадёт с сайта после сохранения.' })
    if (ok) set(items.filter((_, k) => k !== i))
  }
  const base = toPath(path)
  return (
    <div className="flex flex-col gap-3">
      {items.length === 0 && <p className="m-0 rounded-[20px] bg-cloud p-4 text-[16px] text-muted">{empty}</p>}
      {items.map((it, i) => (
        <div key={it?.id || i} className="rounded-[22px] border-2 border-line p-4 md:p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="grid h-8 min-w-8 place-items-center rounded-full bg-ink px-2 text-[14px] font-black text-white">{i + 1}</span>
            <b className="min-w-0 flex-1 truncate text-[17px]">{itemTitle?.(it, i)}</b>
            <button type="button" className="a-btn-sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Выше">↑ Выше</button>
            <button type="button" className="a-btn-sm" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Ниже">↓ Ниже</button>
            <button type="button" className="a-btn-sm a-btn-sm-red" onClick={() => remove(i)}>Удалить</button>
          </div>
          {children([...base, i], it, i)}
        </div>
      ))}
      {(!max || items.length < max) && (
        <button type="button" className="a-btn-add" onClick={() => set([...items, typeof newItem === 'function' ? newItem() : newItem])}>{addLabel}</button>
      )}
    </div>
  )
}
