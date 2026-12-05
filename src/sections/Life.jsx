import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useContent } from '../data/ContentContext'
import SectionTitle from '../components/SectionTitle'
import Reveal from '../components/Reveal'

// Жизнь центра (галерея), отзывы, частые вопросы
export default function Life() {
  const { gallery: g, reviews: r, faq } = useContent()
  const [openQ, setOpenQ] = useState(0)
  const reviews = r.items.length ? r.items : Array.from({ length: r.placeholders }, (_, i) => ({ id: `ph-${i}`, placeholder: true }))
  const span = { big: 'col-span-2 row-span-2', wide: 'col-span-2' }

  return (
    <section className="rounded-[44px] bg-white py-12 md:rounded-[72px] md:py-[100px]">
      <div className="container-x">
        <SectionTitle title={g.title} accent={g.titleAccent} extra={<a href={g.link.url} className="font-black" target="_blank" rel="noreferrer">{g.link.label}</a>} />
        <div className="grid auto-rows-[110px] grid-cols-2 gap-2.5 md:auto-rows-[170px] md:grid-cols-6 md:gap-4">
          {g.items.map((it, i) => (
            <Reveal key={i} delay={i * 0.05} className={`grid place-items-center overflow-hidden rounded-3xl md:rounded-[32px] ${span[it.size] || ''}`} style={{ background: it.bg }}>
              {it.photo
                ? <img src={it.photo} alt="" loading="lazy" className="h-full w-full object-cover" />
                : <img src={it.image} alt="" className={`float-ic ${it.size === 'wide' ? 'h-[85%]' : 'w-[62%]'}`} style={{ animationDelay: `${i * 0.3}s` }} />}
            </Reveal>
          ))}
          <Reveal className="col-span-2 grid place-items-center rounded-3xl bg-brand p-5 text-center text-[16px] font-black text-white md:rounded-[32px] md:text-[20px]">{g.placeholderText}</Reveal>
        </div>

        <SectionTitle title={r.title} accent={r.titleAccent} className="mt-14 md:mt-[100px]" />
        <div className="no-scrollbar -mx-[18px] flex snap-x gap-3 overflow-x-auto px-[18px] md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:px-0">
          {reviews.map((rv, i) => (
            <Reveal key={rv.id} delay={i * 0.08} className={`w-[280px] flex-none snap-start rounded-[28px] p-6 md:w-auto md:rounded-[32px] md:p-[30px] ${rv.placeholder ? 'border-[3px] border-dashed border-[#e1e1e7] text-[#8a8a94]' : 'bg-cloud'}`}>
              <span className={`font-display block text-[60px] leading-[.6] ${rv.placeholder ? 'text-[#e1e1e7]' : 'text-brand'}`}>“</span>
              {rv.placeholder ? (
                <>
                  <h3 className="mt-4 mb-1.5 text-[18px] font-black text-muted md:text-[20px]">Место для отзыва</h3>
                  <p className="m-0 text-[15px] md:text-[16px]">Скоро здесь появятся отзывы родителей.</p>
                </>
              ) : (
                <>
                  <p className="mt-4 mb-4 text-[16px]">{rv.text}</p>
                  <b>{rv.name}</b>{rv.child && <span className="text-muted"> · {rv.child}</span>}
                </>
              )}
            </Reveal>
          ))}
        </div>

        <SectionTitle title={faq.title} accent={faq.titleAccent} className="mt-14 md:mt-[100px]" />
        <div className="grid gap-3 md:grid-cols-2 md:gap-4">
          {faq.items.map((f, i) => {
            const open = openQ === i
            return (
              <Reveal key={f.q} delay={(i % 2) * 0.06} className="rounded-3xl bg-cloud md:rounded-[28px]">
                <button type="button" aria-expanded={open} onClick={() => setOpenQ(open ? -1 : i)} className="flex w-full cursor-pointer items-start gap-4 border-0 bg-transparent p-5 text-left md:px-7 md:py-6">
                  <motion.span animate={{ rotate: open ? 180 : 0, backgroundColor: open ? '#141414' : '#E52521' }} className="font-display grid h-11 w-11 flex-none place-items-center rounded-full text-[20px] text-white">?</motion.span>
                  <div className="flex-1">
                    <h3 className="pt-2 text-[17px] font-black md:text-[20px]">{f.q}</h3>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="m-0 overflow-hidden text-[15px] text-muted md:text-[16px]">
                          <span className="block pt-1.5">{f.a}</span>
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </button>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
