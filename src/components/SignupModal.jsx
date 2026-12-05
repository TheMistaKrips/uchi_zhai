import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useContent } from '../data/ContentContext'
import { useSignup } from '../lib/signup'
import { holidaysActive } from '../lib/season'
import { formatPrice, formatWhen, upcoming } from '../lib/format'
import { CloseIcon } from './Icons'
import { Agree, FormError, Success, ages, useLeadForm } from './LeadForm'

export default function SignupModal() {
  const s = useSignup()
  const { masterClasses, courseOptions: baseOptions, popup, holidays } = useContent()
  const hCourse = holidaysActive(holidays) && holidays.course
  const courseOptions = hCourse && !baseOptions.includes(hCourse) ? [hCourse, ...baseOptions] : baseOptions
  const items = upcoming(masterClasses.items)
  const [mode, setMode] = useState('mk')
  const [mk, setMk] = useState(null)
  const [course, setCourse] = useState(courseOptions[0])

  // Синхронизация с тем, откуда открыли окно
  useEffect(() => {
    if (!s.isOpen) return
    const m = s.mode === 'mk' && items.length === 0 ? 'course' : s.mode
    setMode(m)
    setMk(s.mk || items[0]?.id || null)
    if (s.course) setCourse(s.course)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.isOpen])

  // Само открывается через N секунд после входа, один раз за визит
  useEffect(() => {
    if (!popup?.delaySeconds || sessionStorage.getItem('popupShown')) return
    const t = setTimeout(() => {
      if (!document.querySelector('[role=dialog]') && !location.pathname.startsWith('/admin')) { sessionStorage.setItem('popupShown', '1'); s.open({ mode: 'mk' }) }
    }, popup.delaySeconds * 1000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const selected = items.find((m) => m.id === mk)
  const f = useLeadForm(() =>
    mode === 'mk'
      ? { type: 'masterclass', masterclassId: selected?.id, masterclass: selected?.title, startsAt: selected?.startsAt, source: 'Окно записи' }
      : { type: 'course', course, source: 'Окно записи' }
  )

  useEffect(() => {
    if (!s.isOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && s.close()
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [s.isOpen, s])

  const close = () => { s.close(); if (f.status === 'done') setTimeout(f.reset, 300) }
  const isMk = mode === 'mk'

  return (
    <AnimatePresence>
      {s.isOpen && (
        <motion.div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/60 md:items-center md:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
          <motion.div
            role="dialog" aria-modal="true" aria-label={isMk ? 'Запись на мастер-класс' : 'Запись на курс'}
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 80, opacity: 0, scale: 0.97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[32px] bg-white shadow-[0_30px_80px_rgba(0,0,0,.35)] md:max-h-[92dvh] md:w-[740px] md:rounded-[40px]"
          >
            <div className="relative flex-none bg-brand px-[18px] pt-6 pb-4 text-white md:px-10 md:pt-[30px] md:pb-6">
              <span className="absolute top-2 left-1/2 h-[5px] w-11 -translate-x-1/2 rounded bg-white/60 md:hidden" />
              <img src="/img/mk.svg" alt="" className="float-ic absolute top-3 right-[68px] w-[72px] md:-top-2 md:right-[86px] md:w-[140px]" />
              <button type="button" aria-label="Закрыть" onClick={close} className="absolute top-[18px] right-3.5 grid h-12 w-12 place-items-center rounded-full bg-white/22 text-white md:top-[22px] md:right-[22px] md:h-[52px] md:w-[52px]"><CloseIcon /></button>
              <h2 className="font-display relative max-w-[210px] text-[24px] md:max-w-[460px] md:text-[32px]">{isMk ? 'Запись на мастер-класс' : 'Запись на курс'}</h2>
              <p className="mt-2 mb-3 hidden max-w-[450px] text-[17px] opacity-92 md:block">
                {isMk ? 'Выберите занятие и оставьте телефон, мы перезвоним и подтвердим запись.' : 'Выберите направление. Первое занятие можно попробовать, а уровень подберём вместе.'}
              </p>
              {f.status !== 'done' && (
                <div role="tablist" className="relative mt-3 flex gap-1 rounded-full bg-black/18 p-1 md:mt-0 md:inline-flex">
                  {[['mk', 'Мастер-класс'], ['course', 'Курс или пробное']].map(([k, label]) => (
                    <button key={k} role="tab" aria-selected={mode === k} type="button" onClick={() => setMode(k)} className={`relative h-11 flex-1 cursor-pointer whitespace-nowrap rounded-full border-0 bg-transparent px-2 text-[15px] font-black md:h-[46px] md:px-[22px] md:text-[17px] ${mode === k ? 'text-brand' : 'text-white'}`}>
                      {mode === k && <motion.span layoutId="seg" className="absolute inset-0 rounded-full bg-white" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                      <span className="relative">{label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="overflow-y-auto px-[18px] pt-3.5 pb-5 md:px-10 md:pt-6 md:pb-[30px]">
              {f.status === 'done' ? (
                <Success onAgain={f.reset} />
              ) : (
                <form onSubmit={f.submit} noValidate className="flex flex-col gap-3">
                  <span className="text-[15px] font-black md:text-[16px]">{isMk ? '1. Выберите мастер-класс' : '1. Что интересно ребёнку?'}</span>
                  <AnimatePresence mode="wait">
                    {isMk ? (
                      <motion.div key="mk" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex flex-col gap-2 md:gap-2.5">
                        {items.length === 0 && <p className="m-0 text-muted">Ближайших мастер-классов пока нет. Выберите курс во второй вкладке.</p>}
                        {items.map((m) => {
                          const on = m.id === mk
                          return (
                            <button key={m.id} type="button" onClick={() => setMk(m.id)} aria-pressed={on} className={`flex cursor-pointer items-center gap-2.5 rounded-[18px] border-[3px] px-3 py-2 text-left md:gap-3.5 md:rounded-[22px] md:px-4 md:py-2.5 ${on ? 'border-brand bg-brand-soft' : 'border-[#ececf0] bg-white hover:border-[#d0d0d8]'}`}>
                              <img src={m.image} alt="" className="h-10 w-10 flex-none md:h-[50px] md:w-[50px]" />
                              <span className="flex-1 text-[15px] leading-tight font-black md:text-[17px]">
                                {m.title}
                                <span className="block text-[13px] font-bold text-muted md:text-[15px]">{formatWhen(m.startsAt, { long: true })}<span className="md:hidden"> · {formatPrice(m.price)}</span></span>
                              </span>
                              <span className="font-display hidden text-[20px] md:block">{formatPrice(m.price)}</span>
                            </button>
                          )
                        })}
                      </motion.div>
                    ) : (
                      <motion.div key="course" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col gap-2.5">
                        <div className="flex flex-wrap gap-1.5 md:grid md:grid-cols-3 md:gap-2">
                          {courseOptions.map((c) => (
                            <button key={c} type="button" aria-pressed={c === course} onClick={() => setCourse(c)} className={`h-10 min-w-0 max-w-full cursor-pointer truncate rounded-full border-0 px-3 text-[14px] font-extrabold md:h-[46px] md:rounded-2xl md:px-2 md:text-[15px] ${c === course ? 'bg-brand text-white' : 'bg-[#F4F4F7] text-ink hover:bg-[#ebebf0]'}`}>{c}</button>
                          ))}
                        </div>
                        <div className="rounded-[14px] bg-[#FFF8E1] px-3 py-2.5 text-[13px] font-bold text-[#5a4300] md:rounded-2xl md:px-4 md:py-3 md:text-[15px]">
                          {course === 'Пока не знаю' ? 'Ничего страшного! Позвоним, расскажем про все направления и поможем выбрать.' : course === hCourse ? `Отметим «${course}» в заявке. Перезвоним, расскажем подробности и забронируем место.` : `Отметим «${course}» в заявке. Можно будет записаться на пробное занятие.`}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <span className="mt-1 text-[15px] font-black md:text-[16px]">2. Ваши контакты</span>
                  <div className="grid gap-2.5 md:grid-cols-3 md:gap-3">
                    <input aria-label="Имя родителя" className="field" value={f.name} onChange={(e) => f.setName(e.target.value)} placeholder="Имя родителя" autoComplete="name" />
                    <input aria-label="Телефон" className="field" type="tel" inputMode="tel" value={f.phone} onChange={(e) => f.setPhone(e.target.value)} placeholder="+7 ___ ___-__-__" autoComplete="tel" />
                    <select aria-label="Возраст ребёнка" className="field px-3" value={f.age} onChange={(e) => f.setAge(e.target.value)}>
                      <option value="">Возраст ребёнка</option>
                      {ages.map((a) => <option key={a}>{a}</option>)}
                    </select>
                  </div>
                  <Agree f={f} />
                  <FormError f={f} />
                  <button type="submit" className="btn w-full text-[18px] md:text-[19px]" disabled={f.status === 'sending'}>{f.status === 'sending' ? 'Отправляем…' : 'Отправить заявку'}</button>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
