import { I18nProvider, useI18n } from './i18n'
import { useReveal, useSpotlight } from './hooks/useReveal'
import { Starfield } from './components/Starfield'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Marquee } from './components/Marquee'
import { Tools } from './components/Tools'
import { Work } from './components/Work'
import { About } from './components/About'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'

function Page() {
  const { lang } = useI18n()
  useReveal(lang)
  useSpotlight()
  return (
    <>
      <a className="skip" href="#tools">{lang === 'tr' ? 'İçeriğe geç' : 'Skip to content'}</a>
      <Starfield />
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Tools />
        <Work />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

export function App() {
  return (
    <I18nProvider>
      <Page />
    </I18nProvider>
  )
}
