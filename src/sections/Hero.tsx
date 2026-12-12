import { useTranslation } from 'react-i18next'
import Logo from '../components/Logo.tsx'
import PearlCanvas from '../components/PearlCanvas.tsx'

export default function Hero() {
  const { t } = useTranslation()

  return (
    <section
      id="hero"
      className="pearl relative isolate grid h-svh place-items-center overflow-hidden"
    >
      <PearlCanvas className="absolute inset-0 -z-10 size-full" />
      <h1>
        <Logo className="h-48 w-auto md:h-64 lg:h-72" />
        <span className="sr-only">
          {t('brand.name')} {t('brand.tagline')}
        </span>
      </h1>
    </section>
  )
}
