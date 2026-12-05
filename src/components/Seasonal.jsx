import { useMemo } from 'react'
import { branchSvg } from '../lib/art'

// Падающий снег (CSS-анимация, детерминированный «рандом», чтобы не прыгал между рендерами)
export function Snow({ count = 40, distance = 11 }) {
  const flakes = useMemo(() => {
    let seed = 7
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    return Array.from({ length: count }, (_, k) => {
      const left = r() * 100, dur = distance * (0.8 + r() * 0.9), delay = -r() * distance * 1.6, op = 0.5 + r() * 0.5
      if (k % 3 === 0) return { type: 'flake', left, dur, delay, op, size: 14 + r() * 22, sway: 1.5 + r() * 2 }
      return { type: 'dot', left, dur, delay, op, size: 4 + r() * 7 }
    })
  }, [count, distance])
  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((f, i) =>
        f.type === 'flake' ? (
          <i key={i} style={{ left: `${f.left}%`, width: f.size, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, opacity: f.op }}>
            <img src="/img/flake.svg" alt="" style={{ animationDuration: `${f.sway}s` }} />
          </i>
        ) : (
          <b key={i} style={{ left: `${f.left}%`, width: f.size, height: f.size, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, opacity: f.op }} />
        )
      )}
    </div>
  )
}

export function Garland({ className = '' }) {
  return <img src="/img/garland.svg" alt="" aria-hidden="true" className={`block w-full ${className}`} />
}

// Еловая ветка с ёлочными шарами. side="right" — зеркально.
export function FirBranch({ side = 'left', id, className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-0 ${className}`}
      style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}
      dangerouslySetInnerHTML={{ __html: branchSvg(id) }}
    />
  )
}
