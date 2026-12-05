import { motion, useReducedMotion } from 'framer-motion'
import { useContent } from '../data/ContentContext'
import { useSignup } from '../lib/signup'
import { isSeason } from '../lib/season'
import Header from '../components/Header'
import HeroMedia from '../components/HeroMedia'
import { FirBranch, Garland, Snow } from '../components/Seasonal'

const pillStyles = [
  'bg-ink text-white', 'bg-brand text-white', 'bg-ink text-white', 'bg-white shadow-[inset_0_0_0_2px_#141414]',
  'bg-brand text-white', 'bg-ink text-white', 'bg-white shadow-[inset_0_0_0_2px_#141414]', 'bg-ink text-white',
]

export default function Hero() {
  const { hero, season } = useContent()
  const { open } = useSignup()
  const winter = isSeason(season)
  const reduce = useReducedMotion()
  const up = (d) => (reduce ? {} : { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { delay: d, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] } })

  return (
    <section id="top" className="relative overflow-hidden rounded-b-[44px] bg-white pb-10 md:rounded-b-[72px] md:pb-[90px]">
      {winter && <Snow count={42} />}
      {winter && (
        <>
          <FirBranch id="fbl" className="top-[64px] -left-[22px] w-[115px] md:top-[88px] md:-left-10 md:w-[210px]" />
          <FirBranch id="fbr" side="right" className="top-[64px] -right-[22px] w-[115px] md:top-[88px] md:-right-10 md:w-[210px]" />
        </>
      )}
      <Header />
      {winter && <Garland className="relative z-10 mt-2.5 h-[30px] md:mt-3.5 md:h-10" />}

      <div className="container-x relative z-10 mt-2 grid grid-cols-[150px_minmax(0,1fr)] items-center gap-x-2 gap-y-4 sm:grid-cols-[220px_minmax(0,1fr)] md:mt-10 lg:mt-[50px] lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-[40px] xl:grid-cols-[500px_minmax(0,1fr)] xl:gap-[50px]">
        <motion.div {...(reduce ? {} : { initial: { opacity: 0, scale: 0.8 }, animate: { opacity: 1, scale: 1 }, transition: { type: 'spring', stiffness: 120, damping: 14 } })} className="lg:row-span-2">
          <HeroMedia media={hero.media} winter={winter} className="w-full max-w-[500px]" />
        </motion.div>

        <div className="flex flex-col gap-[22px] lg:row-span-2">
          <motion.span {...up(0.1)} className="pill hidden self-start bg-brand-soft text-brand-dark lg:inline-flex">{hero.tag}</motion.span>
          <motion.h1 {...up(0.2)} className="font-display text-[28px] leading-[1.1] tracking-[-0.5px] [overflow-wrap:break-word] sm:text-[40px] md:text-[54px] xl:text-[68px] xl:tracking-[-1px]">
            <span className="text-brand">{hero.titleTop}</span>{' '}
            <br className="hidden lg:block" />
            {hero.titleMiddle}{' '}
            <br className="hidden lg:block" />
            <span className="text-brand">{hero.titleAccent}</span>
            <img src="/img/arrow.svg" alt="" className="ml-3 hidden w-[120px] -scale-x-100 -rotate-[10deg] align-middle lg:inline" />
          </motion.h1>
          <motion.div {...up(0.35)} className="hidden flex-col gap-[22px] lg:flex">
            <HeroBody hero={hero} open={open} />
          </motion.div>
        </div>
      </div>

      <div className="container-x relative z-10 mt-4 lg:hidden">
        <HeroBody hero={hero} open={open} />
      </div>
    </section>
  )
}

function HeroBody({ hero, open }) {
  return (
    <>
      <p className="m-0 max-w-[620px] text-[17px] text-body md:text-[20px]">{hero.text}</p>
      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap lg:mt-0 lg:gap-3">
        <button type="button" className="btn" onClick={() => open({ mode: 'mk' })}>{hero.primaryCta}</button>
        <a className="btn btn-outline" href="#dirs">{hero.secondaryCta}</a>
      </div>
      <div className="no-scrollbar -mx-[18px] mt-5 flex gap-2.5 overflow-x-auto px-[18px] lg:mx-0 lg:mt-1.5 lg:flex-wrap lg:overflow-visible lg:px-0">
        {hero.pills.map((p, i) => (
          <span key={p} className={`pill flex-none ${pillStyles[i % pillStyles.length]}`}>{p}</span>
        ))}
      </div>
    </>
  )
}
