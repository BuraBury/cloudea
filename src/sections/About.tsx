import { useTranslation } from 'react-i18next'
import portraitSmallAvif from '../assets/portrait-768.avif'
import portraitSmall from '../assets/portrait-768.webp'
import portraitAvif from '../assets/portrait.avif'
import portrait from '../assets/portrait.webp'
import { Section, SectionHeading } from '../components/Section.tsx'

const portraitSizes = '(min-width: 64rem) 410px, (min-width: 40rem) 40vw, min(26rem, 100vw - 40px)'

function Name() {
    return (
        <svg
            aria-hidden="true"
            viewBox="9 0 315 72"
            fill="currentColor"
            className="relative -z-10 -mx-4 -mb-[5%] w-[calc(100%+2rem)] overflow-visible font-script text-beige opacity-35 sm:absolute sm:bottom-0 sm:left-0 sm:m-0 sm:w-[70%]"
        >
            <text y="72" fontSize="100">
                Klaudia
            </text>
        </svg>
    )
}

function Portrait() {
    const { t } = useTranslation()

    return (
        <picture className="ml-auto block w-(--portrait-width)">
            <source
                type="image/avif"
                srcSet={`${portraitSmallAvif} 768w, ${portraitAvif} 1122w`}
                sizes={portraitSizes}
            />
            <img
                src={portrait}
                srcSet={`${portraitSmall} 768w, ${portrait} 1122w`}
                sizes={portraitSizes}
                alt={t('about.photoAlt')}
                width={1122}
                height={1402}
                loading="lazy"
                className="block h-auto w-full"
            />
        </picture>
    )
}

export default function About() {
    const { t } = useTranslation()

    return (
        <Section id="o-mnie" className="isolate bg-blue px-gutter pt-section">
            <div className="page-width sm:relative sm:flex sm:items-end sm:gap-8">
                <div className="sm:self-center sm:pb-[20%]">
                    <SectionHeading>{t('about.heading')}</SectionHeading>
                    <p className="mt-6 max-w-lg leading-relaxed font-medium text-beige">
                        {t('about.body')}
                    </p>
                </div>
                <div className="mt-10 shrink-0 sm:mt-0 sm:ml-auto">
                    <Name />
                    <Portrait />
                </div>
            </div>
        </Section>
    )
}
