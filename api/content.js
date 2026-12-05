// GET  /api/content — контент сайта, сохранённый в админке (сайт накладывает его на значения по умолчанию)
// PUT  /api/content — сохранить контент (только админ)
import { handler, readJson, send, fail } from '../server/http.js'
import { getJson, setJson } from '../server/store.js'
import { requireAdmin } from '../server/auth.js'

export default handler({
  async GET(req, res) {
    const data = await getJson('content')
    send(res, 200, data || {})
  },
  async PUT(req, res) {
    if (!requireAdmin(req, res)) return
    const body = await readJson(req, 1_500_000)
    if (!body || typeof body !== 'object' || Array.isArray(body)) return fail(res, 400, 'Неверные данные')
    const content = { ...body, updatedAt: new Date().toISOString() }
    await setJson('content', content)
    send(res, 200, { ok: true, updatedAt: content.updatedAt })
  },
})
