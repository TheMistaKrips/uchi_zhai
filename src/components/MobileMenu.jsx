import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useContent } from '../data/ContentContext'
import { useSignup } from '../lib/signup'
import { formatWhen, telHref, upcoming } from '../lib/format'
import { ChevronIcon, CloseIcon, MaxIcon, PhoneIcon, TelegramIcon } from './Icons'
import { Logo } from './Header'
import { Garland } from './Seasonal'

export default function MobileMenu({ open, onClose }) {
  const { nav, contacts, masterClasses } = useContent()
  const signup = useSignup()
  const next = upcoming(masterClasses.items)[0]

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [open, onClose])

  const go = (fn) => () => { onClose(); fn?.() }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog" aria-modal="true" aria-label="Меню"
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-white"
          initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        >
          <div className="flex items-center gap-2.5 px-[18px] pt-3.5">
            <Logo size={48} />
            <button type="button" onClick={onClose} aria-label="Закрыть меню" className="ml-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand text-white"><CloseIcon /></button>
          </div>
          <Garland className="mt-2.5 h-[30px]" />
          <nav aria-label="Разделы сайта" className="flex flex-col gap-0.5 px-2 pt-1.5">
            {nav.map((n, i) => (
              <motion.a
                key={n.href} href={n.href} onClick={onClose}
                initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.08 + i * 0.07, type: 'spring', stiffness: 300, damping: 24 }}
                className="flex items-center gap-3.5 rounded-[22px] px-3.5 py-3 no-underline hover:bg-brand-soft"
              >
                <span className="grid h-[52px] w-[52px] flex-none place-items-center rounded-2xl" style={{ background: n.bg }}>
                  <img src={n.image} alt="" className="float-ic h-[46px] w-[46px]" style={{ animationDelay: `${i * 0.2}s` }} />
                </span>
                <span>
                  <span className="font-display block text-[22px]">{n.label}</span>
                  <span className="text-[14px] font-bold text-muted">{n.sub}</span>
                </span>
                <span className="ml-auto grid h-9 w-9 flex-none place-items-center rounded-full bg-[#F4F4F7]"><ChevronIcon /></span>
              </motion.a>
            ))}
          </nav>
          {next && (
            <div className="mx-[18px] mt-2.5 flex items-center gap-3 rounded-3xl bg-brand px-4 py-3.5 text-white">
              <img src={next.image} alt="" className="float-ic h-[60px] w-[60px] flex-none" />
              <div className="min-w-0 flex-1">
                <span className="text-[13px] font-extrabold opacity-90">Ближайший мастер-класс · {formatWhen(next.startsAt).split(' · ')[0]}</span>
                <div className="text-[16px] leading-tight font-black">{next.title}</div>
              </div>
              <button type="button" onClick={go(() => signup.open({ mode: 'mk', mk: next.id }))} className="h-11 flex-none rounded-full bg-white px-3.5 text-[14px] font-black text-brand">Записаться</button>
            </div>
          )}
          <div className="mx-[18px] mt-3 grid grid-cols-3 gap-2">
            {[
              { href: telHref(contacts.phones[0].value), label: 'Позвонить', icon: <PhoneIcon className="text-brand" /> },
              { href: contacts.telegram.url, label: 'Telegram', icon: <TelegramIcon className="text-[#2AABEE]" /> },
              { href: contacts.max.url || '#contacts', label: 'Max', icon: <MaxIcon className="text-[#7B5CFF]" /> },
            ].map((c) => (
              <a key={c.label} href={c.href} onClick={c.href.startsWith('#') ? onClose : undefined} className="flex h-14 flex-col items-center justify-center gap-0.5 rounded-[18px] bg-[#F4F4F7] text-[13px] font-extrabold no-underline">
                {c.icon}{c.label}
              </a>
            ))}
          </div>
          <p className="mx-[18px] mt-2.5 text-center text-[13px] text-muted">{contacts.address}</p>
          <div className="mt-auto px-[18px] pt-4 pb-5">
            <button type="button" onClick={go(() => signup.open({ mode: 'course' }))} className="btn btn-dark w-full text-[18px]">Записаться на пробное занятие</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
