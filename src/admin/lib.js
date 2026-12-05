// Запросы админки к серверу. Куки входа передаются автоматически,
// заголовок X-Admin нужен сервером для всех изменяющих запросов (защита от подделки запросов).
export async function api(path, { method = 'GET', body } = {}) {
  let res
  try {
    res = await fetch('/api/' + path, {
      method,
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(method !== 'GET' ? { 'X-Admin': '1' } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Нет связи с сервером. Проверьте интернет.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `Ошибка сервера (${res.status})`)
    err.status = res.status
    throw err
  }
  return data
}

// Чтение и неизменяемая запись по пути вида ['hero', 'media', 'type']
export const getIn = (obj, path) => path.reduce((o, k) => (o == null ? undefined : o[k]), obj)
export function setIn(obj, path, value) {
  if (!path.length) return value
  const [k, ...rest] = path
  const base = obj ?? (typeof k === 'number' ? [] : {})
  const copy = Array.isArray(base) ? [...base] : { ...base }
  copy[k] = setIn(base[k], rest, value)
  return copy
}
export const toPath = (p) => (Array.isArray(p) ? p : String(p).split('.').map((s) => (/^\d+$/.test(s) ? Number(s) : s)))

export const uid = (prefix = 'id') => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

// Уменьшаем фото перед загрузкой: длинная сторона до maxSide, JPEG/WebP.
// SVG, GIF и Lottie загружаются как есть.
export async function prepareFile(file, maxSide = 1600) {
  const isRaster = /^image\/(jpeg|png|webp)$/.test(file.type)
  if (!isRaster) return file
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) return file
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  if (scale === 1 && file.size < 900_000) return file
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const type = file.type === 'image/png' ? 'image/webp' : 'image/jpeg' // webp сохраняет прозрачность
  const blob = await new Promise((r) => canvas.toBlob(r, type, 0.85))
  if (!blob || blob.size >= file.size) return file
  const ext = type === 'image/webp' ? 'webp' : 'jpg'
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.' + ext, { type })
}

const toBase64 = (file) => new Promise((resolve, reject) => {
  const r = new FileReader()
  r.onload = () => resolve(String(r.result).split(',')[1])
  r.onerror = () => reject(new Error('Не удалось прочитать файл'))
  r.readAsDataURL(file)
})

// Vercel принимает запрос до 4,5 МБ, а base64 увеличивает файл на треть — поэтому 3 МБ
const MAX = 3 * 1024 * 1024
export async function uploadFile(rawFile) {
  const file = await prepareFile(rawFile)
  if (file.size > MAX) throw new Error('Файл больше 3 МБ. Выберите файл поменьше.')
  let type = file.type
  if (!type && /\.lottie$/i.test(file.name)) type = 'application/zip'
  if (!type && /\.json$/i.test(file.name)) type = 'application/json'
  const data = await toBase64(file)
  const { url } = await api('upload', { method: 'POST', body: { name: file.name, type, data } })
  return url
}

// Встроенные картинки сайта, которые можно выбрать без загрузки
export const builtInImages = [
  'mk', 'math', 'english', 'oge', 'ege', 'cube', 'design', 'sketch', 'arduino', 'elec', 'code',
  'coin', 'snowman', 'ornament', 'candle', 'gnome', 'gnomeLight', 'cookie', 'sheep',
  'minecraft', 'scratchjr', 'scratch', 'tinkercad', 'kodu', 'godot', 'stencyl', 'thunk', 'js',
  'unity', 'blender', 'unreal', 'web', 'android', 'python', 'php', 'soon',
].map((n) => `/img/${n}.svg`)

// Дата и время мастер-класса ↔ строка с часовым поясом Калининграда (UTC+2, без перехода на летнее время)
export const splitStartsAt = (s = '') => {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(s)
  return m ? { date: m[1], time: m[2] } : { date: '', time: '' }
}
export const joinStartsAt = (date, time) => (date ? `${date}T${time || '12:00'}:00+02:00` : '')

export function csvDownload(rows, filename) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const text = '﻿' + rows.map((r) => r.map(esc).join(';')).join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
