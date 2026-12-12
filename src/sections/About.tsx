import { useTranslation } from 'react-i18next'
import portraitSmallAvif from '../assets/portrait-768.avif'
import portraitSmall from '../assets/portrait-768.webp'
import portraitAvif from '../assets/portrait.avif'
import portrait from '../assets/portrait.webp'

const portraitSizes =
  '(min-width: 64rem) 410px, (min-width: 40rem) 40vw, min(26rem, 100vw - 40px)'

function Portrait() {
  const { t } = useTranslation()

  return (
    <picture className="mt-10 ml-auto block w-full max-w-[26rem] shrink-0 sm:mt-0 sm:w-2/5">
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
    <section
      id="o-mnie"
      aria-labelledby="o-mnie-heading"
      className="section bg-blue pb-0"
    >
      <div className="mx-auto max-w-5xl sm:flex sm:items-end sm:gap-8">
        <div className="sm:self-center sm:pb-14 md:pb-20">
          <h2 id="o-mnie-heading" className="section-heading">
            {t('about.heading')}
          </h2>
          <p className="mt-6 max-w-[30em] leading-relaxed font-medium text-beige">
            {t('about.body')}
          </p>
        </div>
        <Portrait />
      </div>
    </section>
  )
}
