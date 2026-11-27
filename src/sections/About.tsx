import { motion } from 'motion/react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import Placeholder from '../components/Placeholder.tsx'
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
      className="mx-auto grid min-h-svh max-w-5xl content-center items-center gap-12 px-5 py-24 md:grid-cols-2"
    >
      <div>
        <h2 className="border-b border-ink/25 pb-3 font-serif text-5xl uppercase md:text-7xl">
          {t('about.heading')}
        </h2>
        <p className="mt-4 font-serif text-2xl text-taupe-dark italic md:text-3xl">
          {t('about.greeting')}
        </p>
        <p className="mt-6 max-w-md text-lg">{t('about.body')}</p>
      </div>
      <motion.div style={{ y: photo }}>
        <Placeholder label={t('about.photo')} className="aspect-4/5" />
      </motion.div>
    </section>
  )
}
