// Сезонное оформление показывается между датами from и to (ММ-ДД), с переходом через Новый год.
export function isSeason(season, now = new Date()) {
  if (!season?.enabled) return false
  const md = (now.getMonth() + 1) * 100 + now.getDate()
  const toNum = (s) => { const [m, d] = s.split('-').map(Number); return m * 100 + d }
  const from = toNum(season.from), to = toNum(season.to)
  return from <= to ? md >= from && md <= to : md >= from || md <= to
}

// Сегодняшняя дата в Калининграде в виде ГГГГ-ММ-ДД
export function todayKld(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kaliningrad', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

// Блок каникул включён и дата «скрыть после» ещё не прошла
export function holidaysActive(h, now = new Date()) {
  if (!h?.visible) return false
  return !h.hideAfter || todayKld(now) <= h.hideAfter
}
