import { lazy, Suspense } from 'react'
import { ContentProvider } from './data/ContentContext'
import { SignupProvider } from './lib/signup'
import Hero from './sections/Hero'
import Holidays, { HolidaysPopup } from './sections/Holidays'
import MasterClasses from './sections/MasterClasses'
import Directions from './sections/Directions'
import Programming from './sections/Programming'
import About from './sections/About'
import Teachers from './sections/Teachers'
import Life from './sections/Life'
import Contacts from './sections/Contacts'
import Footer from './sections/Footer'
import SignupModal from './components/SignupModal'
import Privacy from './pages/Privacy'

const AdminApp = lazy(() => import('./admin/AdminApp'))
const path = () => location.pathname.replace(/\/+$/, '') || '/'

export default function App() {
  if (path() === '/admin') return <Suspense fallback={null}><AdminApp /></Suspense>
  const isPrivacy = path() === '/privacy'
  return (
    <ContentProvider>
      <SignupProvider>
        {isPrivacy ? (
          <Privacy />
        ) : (
          <>
            <main className="overflow-x-clip">
              <Hero />
              <Holidays />
              <MasterClasses />
              <Directions />
              <Programming />
              <About />
              <Teachers />
              <Life />
              <Contacts />
            </main>
            <Footer />
            <SignupModal />
            <HolidaysPopup />
          </>
        )}
      </SignupProvider>
    </ContentProvider>
  )
}
