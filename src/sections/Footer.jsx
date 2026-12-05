import { useContent } from '../data/ContentContext'
import { Logo } from '../components/Header'

export default function Footer() {
  const { footer } = useContent()
  return (
    <footer className="bg-ink py-7 text-[14px] text-[#d9d9de] md:py-11 md:text-[15px]">
      <div className="container-x flex flex-col items-start gap-3.5 md:flex-row md:items-center md:justify-between md:gap-6">
        <Logo size={48} light />
        <span>© {new Date().getFullYear()} {footer.copyright}</span>
        <a href={footer.policyUrl}>Политика конфиденциальности</a>
      </div>
    </footer>
  )
}
