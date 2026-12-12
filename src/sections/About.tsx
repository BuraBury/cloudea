import { useTranslation } from 'react-i18next'
import portraitSmallAvif from '../assets/portrait-768.avif'
import portraitSmall from '../assets/portrait-768.webp'
import portraitAvif from '../assets/portrait.avif'
import portrait from '../assets/portrait.webp'

const portraitSizes = '(min-width: 48rem) 36vw, min(26rem, 88vw)'

function Portrait() {
  const { t } = useTranslation()

  return (
    <picture>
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
        className="mt-12 ml-auto block h-auto w-[min(26rem,88vw)] md:absolute md:right-[8vw] md:bottom-0 md:mt-0 md:w-[36vw]"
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
      className="relative bg-blue pt-20 md:flex md:min-h-[53vw] md:items-center md:py-[8vw]"
    >
      <div className="px-5 md:max-w-[54vw] md:pr-0 md:pl-[5.5vw]">
        <h2
          id="o-mnie-heading"
          className="font-serif text-[3.25rem] leading-[1.1] text-balance md:text-[7vw]"
        >
          {t('about.heading')}
        </h2>
        <p className="mt-6 max-w-[30em] leading-relaxed font-medium text-white md:mt-[2.5vw] md:text-[clamp(1rem,1.3vw,1.5rem)]">
          {t('about.body')}
        </p>
      </div>
      <Portrait />
    </section>
  )
}
