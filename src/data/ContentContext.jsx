import { createContext, useContext, useEffect, useState } from 'react'
import { defaultContent } from './content'

const ContentContext = createContext(defaultContent)

// Глубокое слияние: то, что сохранено в админке, перекрывает значения по умолчанию.
// Массивы (списки) заменяются целиком.
export function merge(base, patch) {
  if (Array.isArray(base) || Array.isArray(patch)) return patch ?? base
  if (base && typeof base === 'object' && patch && typeof patch === 'object') {
    const out = { ...base }
    for (const k of Object.keys(patch)) out[k] = merge(base[k], patch[k])
    return out
  }
  return patch === undefined || patch === null ? base : patch
}

const CONTENT_URL = import.meta.env.VITE_CONTENT_URL || '/api/content'
const CACHE_KEY = 'uz_content'

function readCache() {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null') } catch { return null }
}

export function ContentProvider({ children }) {
  const cached = readCache()
  const [content, setContent] = useState(() => merge(defaultContent, cached || {}))
  // Без кэша (первый визит) коротко ждём ответ сервера, чтобы не мигал старый текст.
  const [ready, setReady] = useState(!!cached)

  useEffect(() => {
    let alive = true
    const timer = setTimeout(() => alive && setReady(true), 1500)
    fetch(CONTENT_URL, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!alive || !data || typeof data !== 'object') return
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)) } catch { /* место закончилось — не страшно */ }
        setContent(merge(defaultContent, data))
      })
      .catch(() => {})
      .finally(() => { if (alive) { clearTimeout(timer); setReady(true) } })
    return () => { alive = false; clearTimeout(timer) }
  }, [])

  if (!ready) return null
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>
}

export const useContent = () => useContext(ContentContext)
