import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useContent } from '../data/ContentContext'
import { useSignup } from '../lib/signup'
import SectionTitle from '../components/SectionTitle'

export default function Programming() {
  const { programming: p } = useContent()
  const { open } = useSignup()
  const [lv, setLv] = useState(p.defaultLevel)
  const cur = p.levels.find((l) => l.id === lv) || p.levels[0]
  const modules = cur.modules.length ? cur.modules : [1, 2, 3].map((n) => ({ name: `Модуль ${n}`, tag: 'скоро', items: ['Программа скоро появится'], image: '/img/soon.svg' }))
  const ask = (v) => v || <span className="rounded-lg bg-white px-2 py-px text-brand-dark">уточняйте</span>

  return (
    <section id="code" className="scroll-mt-20 py-14 md:py-[110px]">
      <div className="container-x">
        <SectionTitle light title={p.title} accent={p.titleAccent} text={p.text} />
        <div role="tablist" aria-label="Уровни" className="no-scrollbar -mx-[18px] mb-4 flex gap-2.5 overflow-x-auto px-[18px] md:mx-0 md:mb-7 md:flex-wrap md:px-0">
          {p.levels.map((l) => (
            <button
              key={l.id} role="tab" aria-selected={l.id === lv} type="button" onClick={() => setLv(l.id)}
              className={`relative h-[52px] flex-none cursor-pointer rounded-full border-2 border-white px-[22px] text-[17px] font-black transition-colors md:h-[60px] md:px-[30px] md:text-[19px] ${l.id === lv ? 'text-ink' : 'bg-transparent text-white hover:bg-white/15'}`}
            >
              {l.id === lv && <motion.span layoutId="lvl-pill" className="absolute inset-0 rounded-full bg-white" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span className="relative">{l.name}</span>
            </button>
          ))}
        </div>

        <div className="grid gap-4 rounded-[36px] bg-ink p-3 text-white md:gap-7 md:rounded-[48px] md:p-10 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={cur.id}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35 }}
              className="relative flex flex-col gap-2.5 overflow-hidden rounded-[26px] bg-brand p-[22px] md:gap-4 md:rounded-[32px] md:p-8"
            >
              <span aria-hidden className="lvl-orb -top-[50px] -right-[50px] h-40 w-40" />
              <span aria-hidden className="lvl-orb right-[30px] -bottom-5 h-[70px] w-[70px]" style={{ animationDelay: '-3s' }} />
              <span aria-hidden className="lvl-shine" />
              <span className="pill relative min-h-[34px] self-start bg-white text-brand md:min-h-[38px]">Уровень</span>
              <motion.h3 className="font-display relative text-[38px] md:text-[52px]" animate={{ rotate: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }} style={{ transformOrigin: 'left bottom' }}>{cur.name}</motion.h3>
              <p className="relative m-0 text-[16px]">{cur.about}</p>
              <div className="relative flex flex-col gap-2 text-[15px] font-extrabold md:text-[17px]">
                <span>Длительность: {cur.duration}</span>
                <span>Возраст: {ask(cur.age)}</span>
                <span>Цена: {ask(cur.price)}</span>
              </div>
              <button type="button" onClick={() => open({ mode: 'course', course: 'Программирование' })} className="btn btn-white relative mt-auto">Записаться на пробное</button>
            </motion.div>
          </AnimatePresence>

          <div className={`grid content-start gap-[84px] pt-[84px] md:gap-x-[18px] md:gap-y-[96px] md:pt-[70px] lg:gap-x-3 xl:gap-x-[18px] ${modules.length === 4 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
            <AnimatePresence mode="popLayout">
              {modules.map((m, i) => (
                <motion.div
                  key={cur.id + m.name}
                  initial={{ opacity: 0, y: 40, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.1, type: 'spring', stiffness: 260, damping: 22 }}
                  className="card flex flex-col gap-2 px-5 pt-24 pb-[22px] text-ink md:px-[22px] lg:px-4 xl:px-[22px] md:pt-[120px] md:pb-6"
                >
                  <img src={m.image} alt="" className="float-ic absolute -top-[70px] left-1/2 h-40 w-40 -translate-x-1/2 md:-top-[74px] md:h-[180px] md:w-[180px]" style={{ animationDelay: `${i * 0.15}s` }} />
                  <span className="text-[14px] font-black text-brand">{m.tag}</span>
                  <h4 className="text-[21px] font-black md:text-[22px]">{m.name}</h4>
                  <ul className="m-0 list-none p-0 text-[15px] text-muted">
                    {m.items.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
