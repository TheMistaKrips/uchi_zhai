// Вход в админку. Логин и пароль берутся ТОЛЬКО из переменных окружения:
//   ADMIN_PHONE    — телефон для входа (например +79937326382)
//   ADMIN_PASSWORD — пароль
//   ADMIN_SECRET   — длинная случайная строка для подписи сессии (необязательно, но лучше задать)
import crypto from 'node:crypto'
import { cookies, fail } from './http.js'

const COOKIE = 'uz_admin'
const MAX_AGE = 60 * 60 * 24 * 30 // 30 дней

const digits = (v) => { const d = String(v || '').replace(/\D/g, '').replace(/^8(?=\d{10}$)/, '7'); return d.length === 10 ? '7' + d : d }
const sha = (v) => crypto.createHash('sha256').update(String(v)).digest()

export const authConfigured = () => Boolean(process.env.ADMIN_PHONE && process.env.ADMIN_PASSWORD)

function secret() {
  return process.env.ADMIN_SECRET || 'uz:' + sha(process.env.ADMIN_PASSWORD || '').toString('hex')
}

export function checkCredentials(phone, password) {
  if (!authConfigured()) return false
  const okPhone = digits(phone) === digits(process.env.ADMIN_PHONE)
  const okPass = crypto.timingSafeEqual(sha(password), sha(process.env.ADMIN_PASSWORD))
  return okPhone && okPass
}

function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const mac = crypto.createHmac('sha256', secret()).update(body).digest('base64url')
  return `${body}.${mac}`
}

function verify(token) {
  if (!token || !token.includes('.')) return null
  const [body, mac] = token.split('.')
  const expected = crypto.createHmac('sha256', secret()).update(body).digest('base64url')
  if (mac.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))
    return data.exp > Date.now() ? data : null
  } catch { return null }
}

const secure = (req) => (req.headers['x-forwarded-proto'] || '').includes('https') || Boolean(process.env.VERCEL)

export function setSession(req, res) {
  const token = sign({ exp: Date.now() + MAX_AGE * 1000 })
  res.setHeader('Set-Cookie', `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}${secure(req) ? '; Secure' : ''}`)
}

export function clearSession(req, res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure(req) ? '; Secure' : ''}`)
}

export const isAdmin = (req) => authConfigured() && Boolean(verify(cookies(req)[COOKIE]))

// Для изменяющих запросов: нужна сессия + заголовок X-Admin (защита от подделки запросов с чужих сайтов)
export function requireAdmin(req, res) {
  if (!isAdmin(req)) { fail(res, 401, 'Нужно войти в админку'); return false }
  if (req.method !== 'GET' && req.headers['x-admin'] !== '1') { fail(res, 403, 'Запрос отклонён'); return false }
  return true
}
