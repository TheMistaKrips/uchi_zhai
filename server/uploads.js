// Загрузка картинок и Lottie-файлов.
// На Vercel: Vercel Blob (переменная BLOB_READ_WRITE_TOKEN появляется после подключения Blob в Storage).
// Локально: файлы кладутся в public/uploads и сразу доступны по /uploads/...
import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'

const TYPES = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg',
  'application/json': 'json', 'application/zip': 'lottie', 'application/octet-stream': 'lottie',
}
export const MAX_BYTES = 4 * 1024 * 1024

export async function saveUpload({ name = 'file', type, data }) {
  const ext = TYPES[type]
  if (!ext) throw Object.assign(new Error('Такой тип файла не поддерживается'), { status: 400 })
  const buf = Buffer.from(String(data || ''), 'base64')
  if (!buf.length) throw Object.assign(new Error('Файл пустой'), { status: 400 })
  if (buf.length > MAX_BYTES) throw Object.assign(new Error('Файл больше 4 МБ — уменьшите его'), { status: 413 })
  if (ext === 'json') { try { JSON.parse(buf.toString('utf8')) } catch { throw Object.assign(new Error('Это не Lottie-файл (JSON не читается)'), { status: 400 }) } }

  const base = String(name).toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'file'
  const fileName = `${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}-${base}.${ext}`

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import('@vercel/blob')
    const blob = await put(`uploads/${fileName}`, buf, { access: 'public', contentType: type, addRandomSuffix: false })
    return blob.url
  }
  if (process.env.VERCEL) throw Object.assign(new Error('Хранилище файлов не подключено: добавьте Vercel Blob в Storage'), { status: 500 })
  const dir = path.resolve(process.cwd(), 'public', 'uploads')
  await fs.mkdir(dir, { recursive: true })
  await fs.writeFile(path.join(dir, fileName), buf)
  return `/uploads/${fileName}`
}
