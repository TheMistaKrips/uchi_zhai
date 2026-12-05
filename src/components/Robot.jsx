import { robotSvg } from '../lib/art'

// Анимированный робот Знайка (inline SVG + CSS-анимации из art.css).
// variant: 'winter' — в шарфе, 'regular' — с бабочкой.
export default function Robot({ id = 'rb', className = '', hideBubble = false, variant = 'winter' }) {
  return (
    <div className={`${className} ${hideBubble ? '[&_.rb-bubble]:hidden' : ''}`} dangerouslySetInnerHTML={{ __html: robotSvg(id, variant) }} />
  )
}
