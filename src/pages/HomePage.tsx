import GermanHint from '../components/GermanHint.tsx'
import Header from '../components/Header.tsx'
import About from '../sections/About.tsx'
import Care from '../sections/Care.tsx'
import Contact from '../sections/Contact.tsx'
import Gallery from '../sections/Gallery.tsx'
import Hero from '../sections/Hero.tsx'
import Services from '../sections/Services.tsx'

export default function HomePage() {
    return (
        <>
            <Header initialLook="clear-over-hero" />
            <GermanHint />
            <main className="@container">
                <Hero />
                <Services />
                <Care />
                <About />
                <Gallery />
                <Contact />
            </main>
        </>
    )
}
