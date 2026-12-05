// POST /api/upload { name, type, data(base64) } — загрузить картинку или Lottie (только админ)
import { handler, readJson, send } from '../server/http.js'
import { requireAdmin } from '../server/auth.js'
import { saveUpload } from '../server/uploads.js'

export default handler({
  async POST(req, res) {
    if (!requireAdmin(req, res)) return
    const b = await readJson(req, 6_000_000)
    const url = await saveUpload(b)
    send(res, 200, { ok: true, url })
  },
})
