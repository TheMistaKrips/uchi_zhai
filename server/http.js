// Мелкие помощники для обработчиков /api — работают и на Vercel, и в локальном dev-сервере Vite.

export function send(res, status, data) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(data))
}

export const fail = (res, status, message) => send(res, status, { ok: false, error: message })

export async function readJson(req, limitBytes = 1_000_000) {
  // На Vercel тело уже может быть разобрано
  const b = req.body
  if (b && typeof b === 'object' && !Buffer.isBuffer(b)) return b
  if (typeof b === 'string') return JSON.parse(b || '{}')
  if (Buffer.isBuffer(b)) return JSON.parse(b.toString('utf8') || '{}')
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > limitBytes) throw Object.assign(new Error('Слишком большой запрос'), { status: 413 })
    chunks.push(chunk)
  }
  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? JSON.parse(raw) : {}
}

export function query(req) {
  if (req.query && typeof req.query === 'object') return req.query
  return Object.fromEntries(new URL(req.url, 'http://local').searchParams)
}

export function cookies(req) {
  const out = {}
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=')
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim())
  }
  return out
}

export function clientIp(req) {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local').split(',')[0].trim()
}

// Обёртка: ловит ошибки и отвечает понятным текстом
export function handler(map) {
  return async (req, res) => {
    const fn = map[req.method]
    if (!fn) return fail(res, 405, 'Метод не поддерживается')
    try {
      await fn(req, res)
    } catch (e) {
      console.error('[api]', e)
      fail(res, e.status || 500, e.status ? e.message : 'Ошибка сервера: ' + e.message)
    }
  }
}
