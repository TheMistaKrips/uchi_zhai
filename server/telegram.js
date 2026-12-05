// Уведомления о заявках в Telegram.
// TELEGRAM_BOT_TOKEN — токен бота (только в переменных окружения Vercel!)
// TELEGRAM_CHAT_ID   — куда слать (id чата или группы; можно несколько через запятую)
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export const telegramConfigured = () => Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID)

const kld = (iso) => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString('ru-RU', { timeZone: 'Europe/Kaliningrad', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
}

export function leadText(l) {
  const isMk = l.type === 'masterclass'
  const when = l.when || (l.startsAt ? kld(l.startsAt) : '')
  return [
    isMk ? '🎨 <b>Запись на мастер-класс</b>' : '🔔 <b>Новая заявка с сайта</b>',
    '',
    isMk ? `<b>${esc(l.masterclass || 'Мастер-класс')}</b>` : `📚 <b>${esc(l.course || 'Направление не выбрано')}</b>`,
    isMk && when ? `🗓 ${esc(when)}` : null,
    '',
    `👤 ${esc(l.name)}`,
    `📞 ${esc(l.phone)}`,
    l.age ? `🧒 Ребёнку ${esc(l.age)}` : null,
    '',
    `<i>${esc(l.source || 'Сайт')} · ${esc(kld(l.createdAt || Date.now()))}</i>`,
  ].filter((x) => x !== null).join('\n')
}

export async function notifyTelegram(text) {
  if (!telegramConfigured()) return { sent: false, reason: 'not-configured' }
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chats = process.env.TELEGRAM_CHAT_ID.split(',').map((s) => s.trim()).filter(Boolean)
  let sent = 0
  for (const chat_id of chats) {
    try {
      const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id, text, parse_mode: 'HTML', disable_web_page_preview: true }),
      })
      if (r.ok) sent++
      else console.error('[telegram]', r.status, await r.text())
    } catch (e) { console.error('[telegram]', e.message) }
  }
  return { sent: sent > 0 }
}
