import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useContent } from '../data/ContentContext'
import { useSignup } from '../lib/signup'
import { holidaysActive } from '../lib/season'
import { CloseIcon } from '../components/Icons'

// Горизонтальный баннер каникул сразу после первого экрана: слева картинка, справа текст и кнопка.
export default function Holidays() {
  const { holidays: h } = useContent()
  const { open } = useSignup()
  if (!holidaysActive(h)) return null
  const signup = () => open({ mode: 'course', course: h.course || h.title })

  return (
    <section id="holidays" className="relative scroll-mt-20 pt-10 md:pt-[70px]">
      <div className="container-x">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative grid overflow-hidden rounded-[32px] bg-ink text-white shadow-[0_30px_70px_rgba(0,0,0,.28)] md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] md:rounded-[44px] lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]"
        >
          {h.image && (
            <div className="relative aspect-[4/3] md:aspect-auto">
              <img src={h.image} alt={h.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[50%_35%]" />
            </div>
          )}

          <div className={`relative flex flex-col gap-4 p-5 sm:p-7 md:gap-5 md:p-9 lg:p-11 ${h.image ? '' : 'md:col-span-2'}`}>
            <div className="flex flex-wrap items-center gap-2">
              {h.badge && <span className="pill bg-[#ffc531] text-ink">{h.badge}</span>}
              {(h.dates || h.time) && (
                <span className="pill bg-white/12 text-white">📅 {[h.dates, h.time].filter(Boolean).join(' · ')}</span>
              )}
            </div>
            <h2 className="font-display text-[26px] leading-[1.12] [overflow-wrap:break-word] md:text-[34px] xl:text-[44px]">{h.title}</h2>
            {h.text && <p className="m-0 max-w-[640px] text-[17px] text-white/85 md:text-[19px]">{h.text}</p>}

            <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
              {h.program?.length > 0 && (
                <div>
                  {h.programTitle && <h3 className="mb-2 text-[16px] font-black text-[#ffc531] uppercase tracking-wide">{h.programTitle}</h3>}
                  <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-[16px] md:text-[17px]">
                    {h.program.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                </div>
              )}
              {h.education?.length > 0 && (
                <div>
                  {h.educationTitle && <h3 className="mb-2 text-[16px] font-black text-[#ffc531] uppercase tracking-wide">💻 {h.educationTitle}</h3>}
                  <div className="flex flex-wrap gap-2">
                    {h.education.map((p) => <span key={p} className="rounded-full bg-white/10 px-3.5 py-1.5 text-[15px] font-bold">{p}</span>)}
                  </div>
                  {h.food && <p className="mt-3 mb-0 text-[15px] text-white/80">🍽 {h.food}</p>}
                </div>
              )}
            </div>

            {h.showBonus && h.bonus && (
              <div className="rounded-2xl bg-brand px-4 py-3 text-[16px] font-extrabold">🎁 {h.bonus}</div>
            )}

            <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
              <button type="button" className="btn" onClick={signup}>{h.button || 'Записаться'}</button>
              {h.showPrice && h.price && (
                <div className="leading-tight">
                  <span className="font-display text-[28px] md:text-[32px]">{h.price}</span>
                  {h.priceNote && <span className="ml-2 text-[15px] text-white/70">{h.priceNote}</span>}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// Маленькая всплывашка слева снизу. Закрыли — больше не показываем, пока текст не поменяется.
export function HolidaysPopup() {
  const { holidays: h } = useContent()
  const s = useSignup()
  const key = 'uz_hpop:' + (h.popupTitle || '') + (h.dates || '')
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (!holidaysActive(h) || !h.popup) return
    if (localStorage.getItem(key)) return
    const t = setTimeout(() => setShow(true), 2500)
    return () => clearTimeout(t)
  }, [h, key])

  const hide = () => { setShow(false); try { localStorage.setItem(key, '1') } catch { /* ignore */ } }
  const go = () => {
    hide()
    const el = document.getElementById('holidays')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else s.open({ mode: 'course', course: h.course || h.title })
  }

  return (
    <AnimatePresence>
      {show && !s.isOpen && (
        <motion.div
          role="complementary"
          aria-label={h.popupTitle}
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          className="fixed bottom-3 left-3 z-50 flex w-[calc(100%-24px)] max-w-[360px] items-center gap-3 rounded-[22px] bg-ink p-2.5 pr-3 text-white shadow-[0_20px_50px_rgba(0,0,0,.35)] md:bottom-6 md:left-6"
        >
          {h.image && <img src={h.image} alt="" className="h-[74px] w-[64px] flex-none rounded-[14px] object-cover object-[50%_35%]" />}
          <button type="button" onClick={go} className="min-w-0 flex-1 cursor-pointer border-0 bg-transparent p-0 text-left text-white">
            <span className="block text-[16px] leading-tight font-black">{h.popupTitle}</span>
            {h.popupText && <span className="mt-1 block text-[13px] leading-snug text-white/80">{h.popupText}</span>}
            <span className="mt-1.5 inline-block text-[14px] font-extrabold text-[#ffc531]">Подробнее →</span>
          </button>
          <button type="button" aria-label="Закрыть" onClick={hide} className="grid h-9 w-9 flex-none cursor-pointer place-items-center self-start rounded-full border-0 bg-white/15 text-white [&_svg]:h-4 [&_svg]:w-4">
            <CloseIcon />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
