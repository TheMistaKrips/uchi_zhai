import { motion } from 'framer-motion'
import { useContent } from '../data/ContentContext'
import { useSignup } from '../lib/signup'
import SectionTitle from '../components/SectionTitle'
import Reveal from '../components/Reveal'

const courseFor = { math: 'Математика', english: 'Английский', oge: 'ОГЭ', ege: 'ЕГЭ', cube: 'Кубик Рубика', design: 'Дизайн', sketch: 'Скетчинг', arduino: 'Arduino', elec: 'Электроника' }

export default function Directions() {
  const { directions: d } = useContent()
  const { open } = useSignup()
  const f = d.featured

  return (
    <section id="dirs" className="scroll-mt-20 rounded-[44px] bg-white py-12 md:rounded-[72px] md:py-[100px]">
      <div className="container-x">
        <SectionTitle title={d.title} accent={d.titleAccent} text={d.text} />
        <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          <Reveal className="col-span-2 lg:row-span-2">
            <a href="#code" className="group relative flex h-full min-h-[250px] flex-col justify-between overflow-hidden rounded-[28px] bg-ink p-6 text-white no-underline md:min-h-[440px] md:rounded-[36px] md:p-9">
              <img src={f.image} alt="" className="float-ic absolute -top-1.5 -right-5 w-[190px] transition-transform md:top-2.5 md:-right-2.5 md:w-[330px]" />
              <span className="pill relative min-h-[34px] self-start bg-brand text-[14px] text-white md:min-h-10 md:text-[15px]">{f.badge}</span>
              <div className="relative">
                <h3 className="font-display mt-[84px] text-[24px] md:mt-0 md:text-[40px] lg:text-[30px] xl:text-[40px]">{f.title}</h3>
                <p className="mt-1.5 mb-0 max-w-[420px] text-[15px] opacity-85 md:mt-3 md:mb-5 md:text-[18px]">{f.text}</p>
                <span className="btn btn-white mt-4 hidden group-hover:text-brand md:inline-flex">{f.button}</span>
              </div>
            </a>
          </Reveal>
          {d.items.map((it, i) => (
            <motion.a
              key={it.id}
              href={it.href || '#contacts'}
              onClick={it.href ? undefined : (e) => { e.preventDefault(); open({ mode: 'course', course: courseFor[it.id] || it.name }) }}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ delay: (i % 4) * 0.06, duration: 0.5 }}
              whileHover={{ y: -6, rotate: i % 2 ? 0.6 : -0.6 }}
              className="flex min-h-[180px] flex-col gap-1 rounded-3xl px-3.5 pt-3.5 pb-[18px] text-ink no-underline md:min-h-[210px] md:gap-1.5 md:rounded-[32px] md:px-6 md:pt-[22px] md:pb-[26px]"
              style={{ background: it.bg }}
            >
              <img src={it.image} alt="" className="float-ic -ml-1.5 h-[84px] w-[92px] md:-mt-1.5 md:mb-1 md:-ml-2 md:h-[110px] md:w-[120px]" style={{ animationDelay: `${i * 0.25}s` }} />
              <h3 className="text-[17px] leading-tight font-black md:text-[21px]">{it.name}</h3>
              <p className="m-0 text-[14px] text-muted md:text-[15px]">{it.desc}</p>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  )
}
