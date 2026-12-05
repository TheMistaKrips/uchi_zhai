import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useContent } from '../data/ContentContext'
import { useSignup } from '../lib/signup'
import { telHref } from '../lib/format'
import { MenuIcon, PhoneIcon } from './Icons'
import MobileMenu from './MobileMenu'

export function Logo({ size = 58, light = false }) {
  const { brand } = useContent()
  return (
    <a href="#top" className="flex flex-none items-center gap-2.5 no-underline" aria-label={`${brand.name} — на главную`}>
      <img src={brand.logo} alt="" width={size} height={size} className="rounded-full object-cover shadow-[0_0_0_3px_#E52521]" style={{ width: size, height: size }} />
      <span className={`font-display text-[20px] tracking-[-.5px] whitespace-nowrap md:text-[24px] ${light ? 'text-white' : ''}`}>
        УЧИ<span className="text-brand">ЗНАЙ</span>
      </span>
    </a>
  )
}

export default function Header() {
  const { nav, contacts } = useContent()
  const { open } = useSignup()
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const phone = contacts.phones[0]

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 140)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const bar = (
    <div className="container-x flex items-center gap-3 lg:gap-4">
      <Logo size={scrolled ? 46 : undefined} />
      <nav aria-label="Разделы сайта" className="mx-auto hidden min-w-0 gap-0.5 rounded-full bg-[#F4F4F7] p-1.5 xl:flex">
        {nav.map((n) => (
          <a key={n.href} className="nav-link" href={n.href}>{n.label}</a>
        ))}
      </nav>
      <a href={telHref(phone.value)} className="ml-auto hidden flex-none items-center gap-2.5 no-underline md:flex xl:ml-0">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-soft text-brand"><PhoneIcon /></span>
        <span className="leading-tight xl:max-[1399px]:hidden">
          <span className="block text-[13px] font-bold text-muted">Позвонить</span>
          <b className="whitespace-nowrap text-[16px]">{phone.value}</b>
        </span>
      </a>
      <button type="button" onClick={() => open({ mode: 'mk' })} className="btn btn-dark hidden min-h-[52px] flex-none px-6 md:inline-flex">Записаться</button>
      <a href={telHref(phone.value)} aria-label="Позвонить" className="ml-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand md:hidden"><PhoneIcon size={22} /></a>
      <button type="button" aria-label="Открыть меню" onClick={() => setMenu(true)} className="grid h-12 w-12 place-items-center rounded-2xl bg-ink text-white xl:hidden"><MenuIcon /></button>
    </div>
  )

  return (
    <>
      <header className="relative z-20 pt-3.5 md:pt-5">{bar}</header>
      <AnimatePresence>
        {scrolled && (
          <motion.header
            key="sticky"
            initial={{ y: -90 }}
            animate={{ y: 0 }}
            exit={{ y: -90 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="fixed inset-x-0 top-0 z-40 bg-white/95 py-2.5 shadow-[0_8px_30px_rgba(0,0,0,.08)] backdrop-blur"
          >
            {bar}
          </motion.header>
        )}
      </AnimatePresence>
      <MobileMenu open={menu} onClose={() => setMenu(false)} />
    </>
  )
}
