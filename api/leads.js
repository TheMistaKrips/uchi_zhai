// POST   /api/leads        — новая заявка с сайта (публично): сохраняем + шлём в Telegram
// GET    /api/leads        — список заявок (админ)
// PATCH  /api/leads        — { id, status?, note? } (админ)
// DELETE /api/leads?id=... — удалить заявку (админ)
import crypto from 'node:crypto'
import { handler, readJson, send, fail, query, clientIp } from '../server/http.js'
import { hset, hget, hdel, hvalues, hit } from '../server/store.js'
import { requireAdmin } from '../server/auth.js'
import { leadText, notifyTelegram } from '../server/telegram.js'

const HASH = 'leads'
const STATUSES = ['new', 'work', 'done']
const str = (v, max = 200) => String(v ?? '').trim().slice(0, max)

export default handler({
  async POST(req, res) {
    const b = await readJson(req, 20_000)
    if (b.website) return send(res, 200, { ok: true }) // ловушка для ботов
    const phoneDigits = String(b.phone || '').replace(/\D/g, '')
    if (!str(b.name)) return fail(res, 400, 'Укажите имя')
    if (phoneDigits.length !== 11) return fail(res, 400, 'Проверьте номер телефона')
    if (!b.agree) return fail(res, 400, 'Нужно согласие на обработку персональных данных')
    if ((await hit(`rl:lead:${clientIp(req)}`, 600)) > 15) return fail(res, 429, 'Слишком много заявок. Позвоните нам, пожалуйста.')

    const lead = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      status: 'new',
      type: b.type === 'masterclass' ? 'masterclass' : 'course',
      name: str(b.name, 80),
      phone: str(b.phone, 30),
      age: str(b.age, 20),
      course: str(b.course, 120),
      masterclass: str(b.masterclass, 160),
      masterclassId: str(b.masterclassId, 80),
      startsAt: str(b.startsAt, 40),
      when: str(b.when, 60),
      source: str(b.source, 80),
      page: str(b.page, 300),
      note: '',
    }
    await hset(HASH, lead.id, lead)
    const tg = await notifyTelegram(leadText(lead)).catch(() => ({ sent: false }))
    if (tg.sent) await hset(HASH, lead.id, { ...lead, telegram: true })
    send(res, 200, { ok: true, id: lead.id })
  },

  async GET(req, res) {
    if (!requireAdmin(req, res)) return
    const list = await hvalues(HASH)
    list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    send(res, 200, { ok: true, items: list })
  },

  async PATCH(req, res) {
    if (!requireAdmin(req, res)) return
    const b = await readJson(req, 20_000)
    const lead = await hget(HASH, str(b.id, 80))
    if (!lead) return fail(res, 404, 'Заявка не найдена')
    if (b.status !== undefined) {
      if (!STATUSES.includes(b.status)) return fail(res, 400, 'Неверный статус')
      lead.status = b.status
    }
    if (b.note !== undefined) lead.note = str(b.note, 1000)
    lead.updatedAt = new Date().toISOString()
    await hset(HASH, lead.id, lead)
    send(res, 200, { ok: true, item: lead })
  },

  async DELETE(req, res) {
    if (!requireAdmin(req, res)) return
    const id = str(query(req).id, 80)
    if (!id) return fail(res, 400, 'Не указана заявка')
    await hdel(HASH, id)
    send(res, 200, { ok: true })
  },
})
