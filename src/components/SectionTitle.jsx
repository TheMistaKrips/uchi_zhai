import Reveal from './Reveal'

// Заголовок секции: крупная строка + акцентная часть + описание справа
export default function SectionTitle({ title, accent, text, light = false, accentColor, extra, className = '' }) {
  return (
    <Reveal className={`mb-8 flex flex-col gap-3 md:mb-12 md:flex-row md:items-end md:justify-between md:gap-8 ${light ? 'text-white' : ''} ${className}`}>
      <h2 className="font-display text-[28px] leading-[1.08] [overflow-wrap:break-word] md:text-[52px] xl:text-[68px]">
        {title}{accent && <> <span className={accentColor || (light ? '' : 'text-brand')}>{accent}</span></>}
      </h2>
      {(text || extra) && (
        <div className="flex max-w-[380px] flex-col items-start gap-4">
          {text && <p className={`m-0 text-[16px] md:text-[19px] ${light ? '' : 'text-muted'}`}>{text}</p>}
          {extra}
        </div>
      )}
    </Reveal>
  )
}
