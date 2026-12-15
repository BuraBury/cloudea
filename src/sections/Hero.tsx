import { useTranslation } from 'react-i18next'
import Emblem from '../components/Emblem.tsx'
import HeaderLookArea from '../components/HeaderLookArea.tsx'
import PearlBackground from '../components/PearlBackground.tsx'
import ScrollHint from '../components/ScrollHint.tsx'

export default function Hero() {
    const { t } = useTranslation()

    return (
        <section id="hero" className="relative isolate h-(--hero-height)">
            <HeaderLookArea look="clear" />
            <PearlBackground />
            <div className="relative grid h-svh place-items-center">
                <h1>
                    <Emblem className="h-48 w-auto md:h-64 lg:h-72" />
                    <span className="sr-only">
                        {t('brand.name')} {t('brand.tagline')}
                    </span>
                </h1>
                <ScrollHint />
            </div>
        </section>
    )
}
