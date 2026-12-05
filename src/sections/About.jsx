import { motion } from 'framer-motion'
import { useContent } from '../data/ContentContext'
import { useSignup } from '../lib/signup'
import SectionTitle from '../components/SectionTitle'
import Reveal from '../components/Reveal'
import { EarIcon, EyeIcon, HeartIcon } from '../components/Icons'

const chipIcons = [EyeIcon, EarIcon, HeartIcon]

export default function About() {
  const { about: a, promo, brand } = useContent()
  const { open } = useSignup()
  const live = a.live

  return (
    <section id="about" className="scroll-mt-20 rounded-[44px] bg-white py-12 md:rounded-[72px] md:py-[100px]">
      <div className="container-x">
        <SectionTitle title={a.title} accent={a.titleAccent} />
        <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {a.steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08} className="rounded-3xl bg-cloud p-[18px] md:rounded-[32px] md:p-7">
              <span className="font-display text-[40px] text-brand md:text-[64px]">{i + 1}</span>
              <h3 className="mt-1.5 mb-1 text-[17px] font-black md:mt-2.5 md:mb-1.5 md:text-[22px]">{s.title}</h3>
              <p className="m-0 text-[14px] text-muted md:text-[16px]">{s.text}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-3 grid gap-3 md:mt-5 md:gap-5 lg:grid-cols-[1.15fr_1fr]">
          <Reveal className="relative flex flex-col justify-center gap-4 overflow-hidden rounded-[28px] bg-ink p-6 text-white md:gap-[22px] md:rounded-[40px] md:p-12">
            <svg viewBox="0 0 200 200" aria-hidden="true" className="absolute -top-[50px] -right-[50px] w-[170px] md:-top-10 md:-right-10 md:w-[220px]">
              <circle cx="100" cy="100" r="90" fill="#E52521" />
              <path d="M62 112c0-26 14-42 34-48l4 12c-11 5-17 13-18 22h18v32H62zm52 0c0-26 14-42 34-48l4 12c-11 5-17 13-18 22h18v32h-38z" fill="#141414" transform="translate(-6 6)" />
            </svg>
            <span className="relative flex h-[34px] items-center self-start rounded-full bg-white/12 px-3.5 text-[14px] font-extrabold md:text-[16px]">{live.badge}</span>
            <h3 className="font-display relative max-w-[270px] text-[26px] leading-[1.12] md:max-w-[480px] md:text-[40px]">
              {live.title} <span className="text-brand">{live.titleAccent}</span>
            </h3>
            <p className="relative m-0 text-[15px] opacity-85 md:text-[18px]">{live.text}</p>
            <div className="relative flex flex-wrap gap-2">
              {live.chips.map((c, i) => {
                const Icon = chipIcons[i % chipIcons.length]
                const last = i === live.chips.length - 1
                return (
                  <motion.span
                    key={c}
                    initial={{ opacity: 0, scale: 0.6 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
                    transition={{ delay: 0.2 + i * 0.15, type: 'spring', stiffness: 300, damping: 16 }}
                    className={`flex h-[46px] items-center gap-2 rounded-full pr-4 pl-2 text-[16px] font-black md:h-14 md:text-[19px] ${last ? 'bg-brand text-white' : 'bg-white text-ink'}`}
                  >
                    <span className={`grid h-[34px] w-[34px] place-items-center rounded-full md:h-11 md:w-11 ${last ? 'bg-white text-brand' : 'bg-brand text-white'}`}><Icon /></span>
                    {c}
                  </motion.span>
                )
              })}
            </div>
            <div className="relative flex items-center gap-3 border-t border-white/15 pt-3.5 md:pt-[18px]">
              <img src={brand.logo} alt="" className="h-11 w-11 rounded-full object-cover shadow-[0_0_0_2px_#E52521] md:h-14 md:w-14" />
              <div className="leading-snug">
                <b className="text-[15px] md:text-[17px]">{live.author}</b>
                <div className="text-[13px] opacity-65 md:text-[15px]">{live.source}</div>
              </div>
            </div>
          </Reveal>
          <div className="grid gap-2.5 md:gap-3.5">
            {a.perks.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.07} className="flex items-center gap-3.5 rounded-[22px] bg-brand-soft p-4 md:gap-[18px] md:rounded-[28px] md:px-6 md:py-[22px]">
                <span className="font-display grid h-12 w-12 flex-none place-items-center rounded-[15px] bg-brand text-[18px] text-white md:h-[58px] md:w-[58px] md:rounded-[18px] md:text-[22px]">{p.icon}</span>
                <div>
                  <h3 className="text-[17px] font-black md:text-[20px]">{p.title}</h3>
                  <p className="m-0 text-[14px] text-muted md:mt-0.5 md:text-[16px]">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {promo.visible && (
          <Reveal className="mt-3 grid items-center gap-4 rounded-[32px] bg-brand p-6 text-white md:mt-5 md:gap-10 md:rounded-[48px] md:px-14 md:py-12 lg:grid-cols-[380px_minmax(0,1fr)]">
            <img src={promo.image} alt={promo.title} className="float-ic mx-auto block w-[200px] md:w-[340px]" />
            <div>
              <span className="pill min-h-[34px] bg-white text-[14px] text-brand md:min-h-10">{promo.badge}</span>
              <h2 className="font-display mt-2.5 mb-2 text-[28px] md:mt-4 md:mb-3 md:text-[64px]">{promo.title}</h2>
              <p className="mt-0 mb-3.5 text-[16px] md:mb-[22px] md:text-[19px]">{promo.text}</p>
              <div className="mb-4 grid gap-2 md:mb-6 md:grid-cols-3 md:gap-3">
                {promo.prices.map((pr) => (
                  <div key={pr.label} className={`flex items-center justify-between rounded-[18px] px-4 py-3 md:block md:rounded-[22px] md:px-[18px] md:py-4 ${pr.highlight ? 'bg-white text-ink' : 'bg-white/16'}`}>
                    <span className="text-[14px] md:text-[15px]">{pr.label}</span>
                    <div className={`font-display text-[20px] md:text-[28px] ${pr.strike ? 'line-through opacity-75' : ''} ${pr.highlight ? 'text-brand' : ''}`}>{pr.value}</div>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => open({ mode: 'course', course: promo.course })} className="btn btn-dark w-full md:w-auto">{promo.button}</button>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}
