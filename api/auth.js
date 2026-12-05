// GET  /api/auth                          — вошёл ли админ + что подключено
// POST /api/auth { action: 'login', phone, password }
// POST /api/auth { action: 'logout' }
import { handler, readJson, send, fail, clientIp } from '../server/http.js'
import { authConfigured, checkCredentials, clearSession, isAdmin, setSession } from '../server/auth.js'
import { hit, usingRedis } from '../server/store.js'
import { telegramConfigured } from '../server/telegram.js'

const status = (req) => ({
  ok: true,
  authed: isAdmin(req),
  configured: authConfigured(),
  services: {
    storage: usingRedis() ? 'redis' : process.env.VERCEL ? 'missing' : 'local',
    uploads: process.env.BLOB_READ_WRITE_TOKEN ? 'blob' : process.env.VERCEL ? 'missing' : 'local',
    telegram: telegramConfigured(),
  },
})

export default handler({
  async GET(req, res) {
    send(res, 200, status(req))
  },
  async POST(req, res) {
    const b = await readJson(req, 10_000)
    if (b.action === 'logout') { clearSession(req, res); return send(res, 200, { ok: true }) }
    if (!authConfigured()) return fail(res, 500, 'Вход не настроен: задайте ADMIN_PHONE и ADMIN_PASSWORD в переменных окружения')
    if ((await hit(`rl:login:${clientIp(req)}`, 900)) > 10) return fail(res, 429, 'Слишком много попыток. Подождите 15 минут.')
    if (!checkCredentials(b.phone, b.password)) return fail(res, 401, 'Неверный телефон или пароль')
    setSession(req, res)
    send(res, 200, { ...status(req), authed: true })
  },
})
