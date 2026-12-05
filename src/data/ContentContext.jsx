import { createContext, useContext, useEffect, useState } from 'react'
import { defaultContent } from './content'

const ContentContext = createContext(defaultContent)

// Глубокое слияние: то, что пришло из админки, перекрывает значения по умолчанию.
function merge(base, patch) {
  if (Array.isArray(base) || Array.isArray(patch)) return patch ?? base
  if (base && typeof base === 'object' && patch && typeof patch === 'object') {
    const out = { ...base }
    for (const k of Object.keys(patch)) out[k] = merge(base[k], patch[k])
    return out
  }
  return patch === undefined ? base : patch
}

// Когда появится API админки, задайте VITE_CONTENT_URL (например /api/content).
const CONTENT_URL = import.meta.env.VITE_CONTENT_URL

export function ContentProvider({ children }) {
  const [content, setContent] = useState(defaultContent)

  useEffect(() => {
    if (!CONTENT_URL) return
    let alive = true
    fetch(CONTENT_URL)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (alive && data) setContent(merge(defaultContent, data)) })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>
}

export const useContent = () => useContext(ContentContext)
