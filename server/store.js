// Хранилище данных.
// На Vercel: Upstash Redis (переменные KV_REST_API_URL/KV_REST_API_TOKEN
// или UPSTASH_REDIS_REST_URL/UPSTASH_REDIS_REST_TOKEN появляются сами после подключения в Marketplace).
// Локально (npm run dev): JSON-файл .data/db.json — ничего настраивать не нужно.
import fs from 'node:fs/promises'
import path from 'node:path'

const redisUrl = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const redisToken = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
export const usingRedis = () => Boolean(redisUrl() && redisToken())
export const onVercel = () => Boolean(process.env.VERCEL)

async function redis(cmd) {
  const res = await fetch(redisUrl(), {
    method: 'POST',
    headers: { Authorization: `Bearer ${redisToken()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data.error) throw new Error('Redis: ' + (data.error || res.status))
  return data.result
}

// ---------- локальный файл ----------
const FILE = path.resolve(process.cwd(), '.data', 'db.json')
let queue = Promise.resolve()
async function readDb() {
  try { return JSON.parse(await fs.readFile(FILE, 'utf8')) } catch { return { kv: {}, hashes: {} } }
}
function withDb(fn) {
  const run = queue.then(async () => {
    const db = await readDb()
    const out = await fn(db)
    await fs.mkdir(path.dirname(FILE), { recursive: true })
    await fs.writeFile(FILE, JSON.stringify(db, null, 2))
    return out
  })
  queue = run.catch(() => {})
  return run
}
function localGuard() {
  if (onVercel()) throw new Error('Хранилище не подключено: добавьте Upstash Redis в Vercel → Storage')
}

// ---------- API ----------
export async function getJson(key) {
  if (usingRedis()) { const v = await redis(['GET', key]); return v ? JSON.parse(v) : null }
  localGuard()
  const db = await readDb()
  return db.kv[key] ?? null
}

export async function setJson(key, value) {
  if (usingRedis()) return redis(['SET', key, JSON.stringify(value)])
  localGuard()
  return withDb((db) => { db.kv[key] = value })
}

export async function hset(hash, field, value) {
  if (usingRedis()) return redis(['HSET', hash, field, JSON.stringify(value)])
  localGuard()
  return withDb((db) => { (db.hashes[hash] ||= {})[field] = value })
}

export async function hget(hash, field) {
  if (usingRedis()) { const v = await redis(['HGET', hash, field]); return v ? JSON.parse(v) : null }
  localGuard()
  const db = await readDb()
  return db.hashes[hash]?.[field] ?? null
}

export async function hdel(hash, field) {
  if (usingRedis()) return redis(['HDEL', hash, field])
  localGuard()
  return withDb((db) => { if (db.hashes[hash]) delete db.hashes[hash][field] })
}

export async function hvalues(hash) {
  if (usingRedis()) {
    const flat = (await redis(['HGETALL', hash])) || []
    const out = []
    for (let i = 1; i < flat.length; i += 2) { try { out.push(JSON.parse(flat[i])) } catch { /* пропускаем битую запись */ } }
    return out
  }
  localGuard()
  const db = await readDb()
  return Object.values(db.hashes[hash] || {})
}

// Простой счётчик попыток (защита входа и формы заявок от перебора/спама)
const memHits = new Map()
export async function hit(key, windowSec) {
  if (usingRedis()) {
    const n = await redis(['INCR', key])
    if (n === 1) await redis(['EXPIRE', key, windowSec])
    return n
  }
  const now = Date.now()
  const rec = memHits.get(key)
  if (!rec || rec.until < now) { memHits.set(key, { n: 1, until: now + windowSec * 1000 }); return 1 }
  rec.n += 1
  return rec.n
}
