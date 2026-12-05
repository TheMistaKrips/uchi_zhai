import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, csvDownload } from './lib'
import { Card, useConfirm, useDraft, useToast } from './ui'
import { upcoming, formatWhen } from '../lib/format'

const STATUS = {
  new: { label: 'Новая', cls: 'bg-brand text-white' },
  work: { label: 'В работе', cls: 'bg-[#ffc531] text-ink' },
  done: { label: 'Готово', cls: 'bg-[#1f9d4d] text-white' },
}
const fmt = (iso) => new Date(iso).toLocaleString('ru-RU', { timeZone: 'Europe/Kaliningrad', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
const dayKey = (d) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Europe/Kaliningrad' })
const what = (l) => (l.type === 'masterclass' ? `Мастер-класс: ${l.masterclass || '—'}` : `Курс: ${l.course || '—'}`)

function useLeads() {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    setError('')
    try { setItems((await api('leads')).items) } catch (e) { setError(e.message) }
  }, [])
  useEffect(() => { load() }, [load])
  return { items, setItems, error, load }
}

export function Dashboard() {
  const { items, error, load } = useLeads()
  const { draft, auth, go } = useDraft()
  const mkCount = upcoming(draft.masterClasses.items).length

  const stats = useMemo(() => {
    if (!items) return null
    const now = Date.now()
    const week = items.filter((l) => now - new Date(l.createdAt) < 7 * 864e5).length
    const days = Array.from({ length: 14 }, (_, i) => dayKey(now - (13 - i) * 864e5))
    const per = Object.fromEntries(days.map((d) => [d, 0]))
    for (const l of items) { const k = dayKey(l.createdAt); if (k in per) per[k]++ }
    const top = {}
    for (const l of items) { const k = l.type === 'masterclass' ? l.masterclass || 'Мастер-класс' : l.course || 'Без курса'; top[k] = (top[k] || 0) + 1 }
    return {
      total: items.length, fresh: items.filter((l) => l.status === 'new').length, week,
      days: days.map((d) => ({ d, n: per[d] })),
      top: Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 6),
    }
  }, [items])

  const s = auth.services || {}
  const svc = [
    ['Хранение данных', s.storage === 'redis' ? 'подключено' : s.storage === 'local' ? 'на этом компьютере (тест)' : 'НЕ подключено', s.storage !== 'missing'],
    ['Загрузка фото', s.uploads === 'blob' ? 'подключено' : s.uploads === 'local' ? 'на этом компьютере (тест)' : 'НЕ подключено', s.uploads !== 'missing'],
    ['Заявки в Telegram', s.telegram ? 'подключено' : 'не подключено', !!s.telegram],
  ]

  return (
    <>
      {error && <Card><p className="m-0 font-bold text-brand-dark">{error}</p><button className="a-btn self-start" onClick={load}>Обновить</button></Card>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Новых заявок" value={stats?.fresh} accent onClick={() => go('leads')} />
        <Stat label="Заявок за неделю" value={stats?.week} />
        <Stat label="Всего заявок" value={stats?.total} />
        <Stat label="Ближайших мастер-классов" value={mkCount} onClick={() => go('mk')} />
      </div>
      {stats && (
        <Card title="Заявки за 14 дней">
          <div className="flex h-[180px] items-end gap-1.5 md:gap-2.5">
            {stats.days.map(({ d, n }) => {
              const max = Math.max(1, ...stats.days.map((x) => x.n))
              return (
                <div key={d} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                  <span className="text-[13px] font-black">{n || ''}</span>
                  <div className="w-full rounded-t-[8px] bg-brand" style={{ height: `${(n / max) * 100}%`, minHeight: n ? 6 : 2, opacity: n ? 1 : 0.2 }} />
                  <span className="text-[11px] text-muted md:text-[12px]">{Number(d.slice(8))}</span>
                </div>
              )
            })}
          </div>
        </Card>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Что выбирают чаще">
          {stats?.top.length ? stats.top.map(([k, n]) => (
            <div key={k} className="flex items-center justify-between gap-3 border-b border-line pb-2 text-[17px] last:border-0"><span className="min-w-0">{k}</span><b>{n}</b></div>
          )) : <p className="m-0 text-muted">Заявок пока нет.</p>}
        </Card>
        <Card title="Подключения" hint="Если что-то не подключено, сайт работает, но эта функция недоступна.">
          {svc.map(([k, v, ok]) => (
            <div key={k} className="flex items-center justify-between gap-3 text-[17px]"><span>{k}</span><b className={ok ? 'text-[#1f9d4d]' : 'text-brand'}>{ok ? '✓' : '✕'} {v}</b></div>
          ))}
        </Card>
      </div>
    </>
  )
}

function Stat({ label, value, accent, onClick }) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag type={onClick ? 'button' : undefined} onClick={onClick} className={`flex flex-col gap-1 rounded-[26px] border-0 p-6 text-left ${accent ? 'bg-brand text-white' : 'bg-white text-ink'} ${onClick ? 'cursor-pointer' : ''}`}>
      <span className="font-display text-[44px] leading-none">{value ?? '…'}</span>
      <span className="text-[17px] font-bold opacity-85">{label}</span>
    </Tag>
  )
}

export function Leads() {
  const { items, setItems, error, load } = useLeads()
  const toast = useToast()
  const confirm = useConfirm()
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')

  const list = useMemo(() => (items || []).filter((l) => {
    if (filter !== 'all' && l.status !== filter) return false
    if (!q.trim()) return true
    const s = q.toLowerCase()
    return [l.name, l.phone, l.course, l.masterclass, l.note].some((v) => String(v || '').toLowerCase().includes(s))
  }), [items, filter, q])

  const patch = async (id, body) => {
    try {
      const { item } = await api('leads', { method: 'PATCH', body: { id, ...body } })
      setItems((arr) => arr.map((l) => (l.id === id ? item : l)))
      toast('Сохранено')
    } catch (e) { toast(e.message, 'error') }
  }
  const remove = async (l) => {
    if (!(await confirm({ title: `Удалить заявку от «${l.name}»?`, text: 'Её нельзя будет вернуть.' }))) return
    try {
      await api(`leads?id=${encodeURIComponent(l.id)}`, { method: 'DELETE' })
      setItems((arr) => arr.filter((x) => x.id !== l.id))
      toast('Заявка удалена')
    } catch (e) { toast(e.message, 'error') }
  }
  const exportCsv = () => csvDownload(
    [['Дата', 'Имя', 'Телефон', 'Возраст', 'Тип', 'Курс / мастер-класс', 'Статус', 'Заметка', 'Откуда'],
      ...list.map((l) => [fmt(l.createdAt), l.name, l.phone, l.age, l.type === 'masterclass' ? 'Мастер-класс' : 'Курс', l.type === 'masterclass' ? l.masterclass : l.course, STATUS[l.status]?.label, l.note, l.source])],
    `zayavki-${dayKey(Date.now())}.csv`,
  )
  const counts = useMemo(() => ({ all: items?.length || 0, ...Object.fromEntries(Object.keys(STATUS).map((k) => [k, (items || []).filter((l) => l.status === k).length])) }), [items])

  return (
    <>
      <Card>
        <div className="flex flex-wrap gap-2">
          {[['all', 'Все'], ...Object.entries(STATUS).map(([k, v]) => [k, v.label])].map(([k, label]) => (
            <button key={k} type="button" onClick={() => setFilter(k)} className={`min-h-[48px] cursor-pointer rounded-full border-2 px-5 text-[17px] font-black ${filter === k ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink'}`}>
              {label} <span className="opacity-70">{counts[k]}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <input className="a-input min-w-[220px] flex-1" placeholder="Поиск: имя, телефон, курс…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button type="button" className="a-btn a-btn-light" onClick={load}>↻ Обновить</button>
          <button type="button" className="a-btn a-btn-light" onClick={exportCsv} disabled={!list.length}>Скачать в Excel</button>
        </div>
      </Card>
      {error && <Card><p className="m-0 font-bold text-brand-dark">{error}</p></Card>}
      {!items && !error && <p className="text-[18px]">Загружаем заявки…</p>}
      {items && list.length === 0 && <Card><p className="m-0 text-[18px] text-muted">{items.length ? 'Ничего не найдено.' : 'Заявок пока нет. Когда родители запишутся на сайте, они появятся здесь.'}</p></Card>}
      {list.map((l) => (
        <article key={l.id} className="flex flex-col gap-3 rounded-[26px] bg-white p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-[14px] font-black ${STATUS[l.status]?.cls}`}>{STATUS[l.status]?.label}</span>
            <span className="text-[15px] text-muted">{fmt(l.createdAt)}</span>
            {l.source && <span className="text-[15px] text-muted">· {l.source}</span>}
          </div>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <b className="text-[22px]">{l.name}</b>
            <a href={`tel:${l.phone.replace(/[^\d+]/g, '')}`} className="text-[20px] font-black text-brand">{l.phone}</a>
            {l.age && <span className="text-[17px] text-muted">ребёнку {l.age}</span>}
          </div>
          <p className="m-0 text-[17px] font-bold">{what(l)}{l.type === 'masterclass' && l.startsAt ? ` · ${formatWhen(l.startsAt, { long: true })}` : ''}</p>
          <NoteField lead={l} onSave={(note) => patch(l.id, { note })} />
          <div className="flex flex-wrap gap-2">
            {Object.entries(STATUS).filter(([k]) => k !== l.status).map(([k, v]) => (
              <button key={k} type="button" className="a-btn-sm" onClick={() => patch(l.id, { status: k })}>→ {v.label}</button>
            ))}
            <a href={`tel:${l.phone.replace(/[^\d+]/g, '')}`} className="a-btn-sm inline-flex items-center no-underline">📞 Позвонить</a>
            <button type="button" className="a-btn-sm a-btn-sm-red ml-auto" onClick={() => remove(l)}>Удалить</button>
          </div>
        </article>
      ))}
    </>
  )
}

function NoteField({ lead, onSave }) {
  const [v, setV] = useState(lead.note || '')
  useEffect(() => setV(lead.note || ''), [lead.note])
  const changed = v !== (lead.note || '')
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <input className="a-input flex-1" placeholder="Заметка: например, «перезвонить в пятницу»" value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && changed && onSave(v)} />
      {changed && <button type="button" className="a-btn a-btn-green" onClick={() => onSave(v)}>Сохранить заметку</button>}
    </div>
  )
}
