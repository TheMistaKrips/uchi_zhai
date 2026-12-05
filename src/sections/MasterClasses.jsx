import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useContent } from '../data/ContentContext'
import { useSignup } from '../lib/signup'
import { formatPrice, formatWhen, upcoming } from '../lib/format'
import SectionTitle from '../components/SectionTitle'

export default function MasterClasses() {
  const { masterClasses: mc, contacts } = useContent()
  const { open } = useSignup()
  // Пересчитываем раз в минуту: карточка исчезает сама, как только мастер-класс начался
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(t) }, [])
  const items = upcoming(mc.items, now)

  return (
    <section id="mk" className="relative scroll-mt-20 overflow-hidden py-14 md:py-[110px]">
      <img src="/img/squiggle.svg" alt="" aria-hidden="true" className="pointer-events-none absolute -top-0 -left-20 w-[480px] max-w-none md:top-5 md:-left-[60px] md:w-[760px]" />
      <div className="container-x relative">
        <SectionTitle
          light
          title={mc.title}
          accent={mc.titleAccent}
          text={mc.text}
          extra={<span className="pill bg-white text-ink">{mc.note}</span>}
          className="md:mb-[110px]"
        />
        {items.length === 0 ? (
          <div className="card mt-6 p-8 text-center text-[18px] font-bold">
            {mc.empty} <a href={contacts.channel.url} className="text-brand">{contacts.channel.value}</a>
          </div>
        ) : (
          <div className="no-scrollbar -mx-[18px] flex snap-x snap-mandatory gap-3 overflow-x-auto px-[18px] pt-[86px] pb-2 md:mx-0 md:grid md:grid-cols-2 md:gap-x-[22px] md:gap-y-[120px] md:overflow-visible md:px-0 md:pt-0 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((m, i) => (
              <motion.article
                key={m.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: (i % 4) * 0.08, duration: 0.55 }}
                whileHover={{ y: -8 }}
                className="card flex w-[270px] flex-none snap-start flex-col gap-2.5 px-5 pt-[100px] pb-5 md:w-auto md:px-6 md:pt-[110px] md:pb-6"
              >
                <img src={m.image} alt="" className="float-ic absolute -top-[76px] left-1/2 h-[160px] w-[160px] -translate-x-1/2 md:-top-[86px] md:h-[190px] md:w-[190px]" style={{ animationDelay: `${i * 0.3}s` }} />
                <span className="pill min-h-9 self-start bg-brand-soft text-[15px] text-brand-dark">{formatWhen(m.startsAt)}</span>
                <h3 className="text-[19px] leading-tight font-black md:text-[21px]">{m.title}</h3>
                <p className="m-0 flex-grow text-[15px] text-muted md:text-[16px]">{m.desc}</p>
                <div className="mt-2 flex items-center justify-between gap-2.5">
                  <span className="font-display text-[22px] md:text-[24px]">{formatPrice(m.price)}</span>
                  <button type="button" onClick={() => open({ mode: 'mk', mk: m.id })} className="btn btn-dark min-h-12 px-5 text-[15px]">Записаться</button>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
