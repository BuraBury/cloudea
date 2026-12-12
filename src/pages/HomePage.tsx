import Header from '../components/Header.tsx'
import About from '../sections/About.tsx'
import Contact from '../sections/Contact.tsx'
import Gallery from '../sections/Gallery.tsx'
import Hero from '../sections/Hero.tsx'
import PearlBand from '../sections/PearlBand.tsx'
import Services from '../sections/Services.tsx'

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="@container">
        <Hero />
        <Services />
        <About />
        <PearlBand />
        <Gallery />
        <Contact />
      </main>
    </>
  )
}
