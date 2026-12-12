import { useTranslation } from 'react-i18next'
import portraitSmallAvif from '../assets/portrait-768.avif'
import portraitSmall from '../assets/portrait-768.webp'
import portraitAvif from '../assets/portrait.avif'
import portrait from '../assets/portrait.webp'
import { Section, SectionHeading } from '../components/Section.tsx'

const portraitSizes =
  '(min-width: 64rem) 410px, (min-width: 40rem) 40vw, min(26rem, 100vw - 40px)'

function Portrait() {
  const { t } = useTranslation()

  return (
    <picture className="mt-10 ml-auto block w-(--portrait-width) shrink-0 sm:mt-0">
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
    <Section id="o-mnie" className="bg-blue px-gutter pt-section">
      <div className="page-width sm:flex sm:items-end sm:gap-8">
        <div className="sm:self-center sm:pb-section">
          <SectionHeading sectionId="o-mnie">
            {t('about.heading')}
          </SectionHeading>
          <p className="mt-6 max-w-lg leading-relaxed font-medium text-beige">
            {t('about.body')}
          </p>
        </div>
        <Portrait />
      </div>
    </Section>
  )
}
