import { robotSvg } from '../lib/art'

// Анимированный робот Знайка (inline SVG + CSS-анимации из art.css)
export default function Robot({ id = 'rb', className = '', hideBubble = false }) {
  return (
    <div className={`${className} ${hideBubble ? '[&_.rb-bubble]:hidden' : ''}`} dangerouslySetInnerHTML={{ __html: robotSvg(id) }} />
  )
}
