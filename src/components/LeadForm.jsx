import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { formatPhone, phoneValid, submitLead } from '../lib/api'

export const ages = Array.from({ length: 12 }, (_, i) => `${i + 6} лет`)

// Общие поля заявки: имя, телефон, (возраст), согласие. onSubmit получает данные.
export function useLeadForm(extra = () => ({})) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [age, setAge] = useState('')
  const [agree, setAgree] = useState(false)
  const [status, setStatus] = useState('idle') // idle | sending | done | error
  const [err, setErr] = useState('')

  const submit = async (e) => {
    e?.preventDefault()
    if (!name.trim()) return setErr('Как к вам обращаться?')
    if (!phoneValid(phone)) return setErr('Проверьте номер телефона')
    if (!agree) return setErr('Нужно согласие на обработку персональных данных')
    setErr(''); setStatus('sending')
    try {
      await submitLead({ name: name.trim(), phone, age, agree: true, ...extra() })
      setStatus('done')
    } catch (e2) {
      setStatus('error'); setErr(e2?.message || 'Не получилось отправить. Позвоните нам, пожалуйста.')
    }
  }
  const reset = () => { setName(''); setPhone(''); setAge(''); setAgree(false); setStatus('idle'); setErr('') }

  return {
    name, setName, phone, setPhone: (v) => setPhone(v ? formatPhone(v) : ''), age, setAge, agree, setAgree,
    status, err, submit, reset,
  }
}

export function Agree({ f, short = false }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-[14px] text-body md:text-[15px]">
      <input type="checkbox" checked={f.agree} onChange={(e) => f.setAgree(e.target.checked)} className="m-0 h-6 w-6 flex-none accent-brand" />
      <span>
        {short ? 'Согласен(на) на обработку ' : 'Я согласен(на) на обработку '}
        <a href="/privacy" target="_blank" className="text-brand">персональных данных</a>
      </span>
    </label>
  )
}

export function FormError({ f }) {
  return (
    <AnimatePresence>
      {f.err && (
        <motion.p role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="m-0 rounded-xl bg-brand-soft px-3.5 py-2.5 text-[14px] font-bold text-brand-dark">
          {f.err}
        </motion.p>
      )}
    </AnimatePresence>
  )
}

export function Success({ onAgain, title = 'Заявка отправлена!' }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-3 py-6 text-center">
      <motion.div initial={{ rotate: -20, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 12 }} className="grid h-20 w-20 place-items-center rounded-full bg-[#2fbf5b] text-white">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
      </motion.div>
      <h3 className="font-display text-[26px]">{title}</h3>
      <p className="m-0 max-w-[340px] text-muted">Мы перезвоним в ближайшее время и подтвердим запись.</p>
      {onAgain && <button type="button" onClick={onAgain} className="btn btn-outline mt-2">Отправить ещё одну</button>}
    </motion.div>
  )
}
