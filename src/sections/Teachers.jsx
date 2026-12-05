import { useContent } from '../data/ContentContext'
import SectionTitle from '../components/SectionTitle'
import Reveal from '../components/Reveal'
import { PersonIcon } from '../components/Icons'

export default function Teachers() {
  const { teachers: t } = useContent()
  const list = t.items.length ? t.items : Array.from({ length: t.placeholders }, (_, i) => ({ id: `ph-${i}`, placeholder: true }))

  return (
    <section className="py-14 md:py-[110px]">
      <div className="container-x">
        <SectionTitle light title={t.title} />
        <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {list.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 0.08} className="card p-2.5 text-ink md:p-4">
              {p.placeholder ? (
                <div className="grid aspect-square place-items-center rounded-[20px] border-[3px] border-dashed border-[#d9d9e0] bg-cloud text-[#b9bac4] md:rounded-[26px]"><PersonIcon /></div>
              ) : (
                <img src={p.photo} alt={p.name} loading="lazy" className="aspect-square w-full rounded-[20px] object-cover md:rounded-[26px]" />
              )}
              <h3 className="mx-1.5 mt-2.5 mb-0.5 text-[16px] font-black md:mt-3.5 md:text-[20px]">{p.placeholder ? 'Скоро здесь' : p.name}</h3>
              <p className="mx-1.5 mt-0 mb-1.5 text-[13px] text-muted md:text-[15px]">{p.placeholder ? 'Знакомьтесь с командой' : p.role}</p>
              {!p.placeholder && p.about && <p className="mx-1.5 mt-0 mb-1.5 text-[13px] md:text-[15px]">{p.about}</p>}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
