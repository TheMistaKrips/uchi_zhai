// Отправка заявок. Бэкенд (Vercel Function /api/leads → Telegram-бот + статистика в админке)
// подключим следующим шагом. Пока VITE_LEADS_URL не задан, работает демо-режим:
// заявка сохраняется в localStorage браузера, чтобы показ сайта проходил без ошибок.
const LEADS_URL = import.meta.env.VITE_LEADS_URL

export async function submitLead(lead) {
  const payload = { ...lead, createdAt: new Date().toISOString(), page: location.href }
  if (!LEADS_URL) {
    const saved = JSON.parse(localStorage.getItem('demoLeads') || '[]')
    saved.push(payload)
    localStorage.setItem('demoLeads', JSON.stringify(saved))
    await new Promise((r) => setTimeout(r, 600))
    return { ok: true, demo: true }
  }
  const res = await fetch(LEADS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
  if (!res.ok) throw new Error('Не удалось отправить заявку')
  return res.json().catch(() => ({ ok: true }))
}

// Простая маска телефона: +7 999 123-45-67
export function formatPhone(raw) {
  let d = raw.replace(/\D/g, '')
  if (d.startsWith('8')) d = '7' + d.slice(1)
  if (!d.startsWith('7')) d = '7' + d
  d = d.slice(0, 11)
  const p = [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)]
  let out = '+7'
  if (p[0]) out += ' ' + p[0]
  if (p[1]) out += ' ' + p[1]
  if (p[2]) out += '-' + p[2]
  if (p[3]) out += '-' + p[3]
  return out
}
export const phoneValid = (v) => v.replace(/\D/g, '').length === 11
