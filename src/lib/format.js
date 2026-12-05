const TZ = 'Europe/Kaliningrad'

export const formatPrice = (n) => (typeof n === 'number' ? `${n.toLocaleString('ru-RU')} ₽` : n)

export function formatWhen(iso, { long = false } = {}) {
  const d = new Date(iso)
  const date = d.toLocaleDateString('ru-RU', { day: 'numeric', month: long ? 'long' : 'short', timeZone: TZ }).replace('.', '')
  const time = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: TZ })
  return long ? `${date}, ${time}` : `${date} · ${time}`
}

// Прошедшие мастер-классы скрываются автоматически.
export const upcoming = (items, now = Date.now()) =>
  items.filter((m) => new Date(m.startsAt).getTime() > now).sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))

export const telHref = (phone) => `tel:${phone.replace(/[^\d+]/g, '')}`
