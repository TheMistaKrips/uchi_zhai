import { useContent } from '../data/ContentContext'
import { telHref } from '../lib/format'
import Reveal from '../components/Reveal'
import { Agree, FormError, Success, ages, useLeadForm } from '../components/LeadForm'
import { useState } from 'react'

export default function Contacts() {
  const { contacts: c, join, courseOptions } = useContent()
  const [course, setCourse] = useState(courseOptions[0])
  const f = useLeadForm(() => ({ type: 'course', course, source: 'Форма «Пробное занятие»' }))

  const tiles = [
    { href: telHref(c.phones[0].value), label: c.phones[0].label, value: c.phones[0].value, cls: 'bg-white/14 text-white', sub: 'opacity-80' },
    { href: telHref(c.phones[1].value), label: c.phones[1].label, value: c.phones[1].value, cls: 'bg-white/14 text-white', sub: 'opacity-80' },
    { href: c.telegram.url, label: c.telegram.label, value: c.telegram.value, cls: 'bg-white text-ink', sub: 'text-muted' },
    { href: c.channel.url, label: c.channel.label, value: c.channel.value, cls: 'bg-white text-ink', sub: 'text-muted' },
    { href: c.max.url || undefined, label: c.max.label, value: c.max.value, cls: 'bg-ink text-white', sub: 'opacity-70' },
    { href: c.instagram.url, label: c.instagram.label, value: c.instagram.value, cls: 'bg-ink text-white', sub: 'opacity-70' },
  ]

  return (
    <section id="contacts" className="relative scroll-mt-20 overflow-hidden pt-14 pb-12 md:pt-[110px] md:pb-[120px]">
      <img src="/img/squiggle.svg" alt="" aria-hidden="true" className="pointer-events-none absolute top-10 -right-20 hidden w-[700px] max-w-none md:block" />
      <div className="container-x relative grid grid-cols-[minmax(0,1fr)] gap-8 md:gap-12 lg:grid-cols-[minmax(0,1fr)_520px]">
        <Reveal className="text-white">
          <h2 className="font-display text-[34px] [overflow-wrap:break-word] md:text-[56px] lg:text-[48px] xl:text-[60px]">{join.title}</h2>
          <p className="mt-3 mb-6 max-w-[520px] text-[17px] md:mt-[18px] md:mb-[34px] md:text-[21px]">{join.text}</p>
          <div className="grid gap-2.5 sm:grid-cols-2 md:gap-3">
            {tiles.map((t) => (
              <a key={t.label} href={t.href} target={t.href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className={`rounded-3xl px-[22px] py-4 no-underline transition-transform hover:-translate-y-1 md:py-[18px] ${t.cls}`}>
                <span className={`text-[14px] md:text-[15px] ${t.sub}`}>{t.label}</span>
                <div className="text-[19px] font-black md:text-[21px]">{t.value}</div>
              </a>
            ))}
          </div>
          <p className="mt-5 mb-0 text-[17px] font-extrabold md:mt-[22px] md:text-[19px]">{c.address}</p>
        </Reveal>

        <Reveal delay={0.1} className="card flex flex-col gap-4 p-6 md:p-10">
          {f.status === 'done' ? (
            <Success onAgain={f.reset} />
          ) : (
            <form onSubmit={f.submit} noValidate className="flex flex-col gap-4">
              <h3 className="font-display text-[26px] md:text-[30px]">{join.formTitle}</h3>
              <label className="flex flex-col gap-1.5 text-[16px] font-extrabold">Имя родителя
                <input className="field" value={f.name} onChange={(e) => f.setName(e.target.value)} placeholder="Например, Анна" autoComplete="name" />
              </label>
              <label className="flex flex-col gap-1.5 text-[16px] font-extrabold">Телефон
                <input className="field" type="tel" inputMode="tel" value={f.phone} onChange={(e) => f.setPhone(e.target.value)} placeholder="+7 ___ ___-__-__" autoComplete="tel" />
              </label>
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
                <label className="flex flex-col gap-1.5 text-[16px] font-extrabold">Направление
                  <select className="field min-w-0 px-3" value={course} onChange={(e) => setCourse(e.target.value)}>
                    {courseOptions.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5 text-[16px] font-extrabold">Возраст
                  <select className="field min-w-0 px-3" value={f.age} onChange={(e) => f.setAge(e.target.value)}>
                    <option value="">Выберите</option>
                    {ages.map((a) => <option key={a}>{a}</option>)}
                  </select>
                </label>
              </div>
              <Agree f={f} short />
              <FormError f={f} />
              <button className="btn w-full" type="submit" disabled={f.status === 'sending'}>{f.status === 'sending' ? 'Отправляем…' : 'Записаться'}</button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  )
}
