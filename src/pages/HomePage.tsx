import Header from '../components/Header.tsx'
import Hero from '../sections/Hero.tsx'
import Services from '../sections/Services.tsx'

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Services />
      </main>
    </>
  )
}
