// Сезонное оформление показывается между датами from и to (ММ-ДД), с переходом через Новый год.
export function isSeason(season, now = new Date()) {
  if (!season?.enabled) return false
  const md = (now.getMonth() + 1) * 100 + now.getDate()
  const toNum = (s) => { const [m, d] = s.split('-').map(Number); return m * 100 + d }
  const from = toNum(season.from), to = toNum(season.to)
  return from <= to ? md >= from && md <= to : md >= from || md <= to
}
