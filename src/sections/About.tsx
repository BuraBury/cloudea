import { motion } from 'motion/react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import nails from '../assets/nails-flowers.webp'
import { useSectionProgress, useShift } from '../hooks/useScrollMotion.ts'

export default function About() {
  const { t } = useTranslation()
  const ref = useRef<HTMLElement>(null)
  const progress = useSectionProgress(ref)
  const photo = useShift(progress, 80, -80)

  return (
    <section
      ref={ref}
      id="o-mnie"
      className="grid min-h-svh content-center py-24"
    >
      <div className="mx-auto grid w-full max-w-5xl items-center gap-12 px-5 md:grid-cols-2">
        <div>
          <h2 className="border-b border-ink/25 pb-3 font-display text-taupe text-5xl uppercase md:text-7xl">
            {t('about.heading')}
          </h2>
          <p className="mt-4 text-xl text-taupe-dark italic md:text-2xl">
            {t('about.greeting')}
          </p>
          <p className="mt-6 max-w-md text-lg">{t('about.body')}</p>
        </div>
        {/* Its own layer, so moving it leaves no trails on the background. */}
        <motion.div style={{ y: photo }} className="will-change-transform">
          <img
            src={nails}
            alt={t('about.photoAlt')}
            width={1000}
            height={976}
            loading="lazy"
            className="h-auto w-full rounded-3xl shadow-lg"
          />
        </motion.div>
      </div>
    </section>
  )
}
