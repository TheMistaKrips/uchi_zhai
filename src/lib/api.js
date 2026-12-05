// Отправка заявок: POST /api/leads → сохраняется для админки и уходит в Telegram.
// Если сервер не отвечает на этот адрес (например, статический предпросмотр без функций),
// заявка сохраняется в localStorage браузера (демо-режим), чтобы показ сайта проходил без ошибок.
const LEADS_URL = import.meta.env.VITE_LEADS_URL || '/api/leads'

export async function submitLead(lead) {
  const payload = { ...lead, page: location.href }
  let res
  try {
    res = await fetch(LEADS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
  } catch {
    throw new Error('Нет связи. Проверьте интернет или позвоните нам.')
  }
  if (res.status === 404 || res.status === 405) {
    const saved = JSON.parse(localStorage.getItem('demoLeads') || '[]')
    saved.push({ ...payload, createdAt: new Date().toISOString() })
    localStorage.setItem('demoLeads', JSON.stringify(saved))
    return { ok: true, demo: true }
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Не удалось отправить заявку')
  return data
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
