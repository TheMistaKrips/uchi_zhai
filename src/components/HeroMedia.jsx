import { lazy, Suspense, useState } from 'react'
import Robot from './Robot'

const LottiePlayer = lazy(() => import('@lottiefiles/dotlottie-react').then((m) => ({ default: m.DotLottieReact })))

// Левая часть первого экрана: робот (зимний / обычный), картинка или Lottie-анимация.
// Если картинка или анимация не загрузилась — показываем робота.
export default function HeroMedia({ media = {}, winter, className = '' }) {
  const [broken, setBroken] = useState(false)
  const robot = <Robot id="hero-rb" variant={media.robot === 'winter' || (media.robot !== 'regular' && winter) ? 'winter' : 'regular'} className={`${className} max-lg:[&_.rb-bubble]:hidden`} />

  if (broken) return robot
  if (media.type === 'image' && media.image) {
    return <img src={media.image} alt="" className={`${className} h-auto object-contain`} onError={() => setBroken(true)} />
  }
  if (media.type === 'lottie' && media.lottie) {
    return (
      <div className={`${className} aspect-square`}>
        <Suspense fallback={null}>
          <LottiePlayer src={media.lottie} loop autoplay style={{ width: '100%', height: '100%' }} dotLottieRefCallback={(d) => d?.addEventListener('loadError', () => setBroken(true))} />
        </Suspense>
      </div>
    )
  }
  return robot
}
