import { ContentProvider } from './data/ContentContext'
import { SignupProvider } from './lib/signup'
import Hero from './sections/Hero'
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

export default function App() {
  const isPrivacy = location.pathname.replace(/\/$/, '') === '/privacy'
  return (
    <ContentProvider>
      <SignupProvider>
        {isPrivacy ? (
          <Privacy />
        ) : (
          <>
            <main className="overflow-x-clip">
              <Hero />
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
          </>
        )}
      </SignupProvider>
    </ContentProvider>
  )
}
