import { useEffect } from 'react'
import Footer from '../components/Footer.tsx'
import Header from '../components/Header.tsx'
import PinnedBookButton from '../components/PinnedBookButton.tsx'
import About from '../sections/About.tsx'
import Contact from '../sections/Contact.tsx'
import Gallery from '../sections/Gallery.tsx'
import Hero from '../sections/Hero.tsx'
import Services from '../sections/Services.tsx'

export default function HomePage() {
  // The browser looks for #section before React has rendered it.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView()
  }, [])

  return (
    <>
      <Header />
      <main className="overflow-x-clip">
        {/* The hero stays pinned behind the about section while it slides
            over it; this wrapper ends the pinning once about has passed. */}
        <div>
          <Hero />
          <About />
        </div>
        <Services />
        <Gallery />
        <Contact />
      </main>
      <Footer />
      <PinnedBookButton />
    </>
  )
}
