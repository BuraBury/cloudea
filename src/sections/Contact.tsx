import { motion } from 'motion/react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import logo from '../assets/logo.webp'
import BookButton from '../components/BookButton.tsx'
import { useSectionProgress, useShift } from '../hooks/useScrollMotion.ts'

export default function Contact() {
  const { t } = useTranslation()
  const ref = useRef<HTMLElement>(null)
  const progress = useSectionProgress(ref, ['start end', 'end end'])
  const rise = useShift(progress, 100, 0, { unit: '%' })

  return (
    <section
      ref={ref}
      id="kontakt"
      className="flex min-h-svh flex-col items-center justify-between gap-10 border-t border-ink/15 px-5 pt-24 text-center"
    >
      <div className="flex flex-col items-center gap-8">
        <h2 className="font-display text-brown text-6xl md:text-8xl">
          {t('contact.heading')}
        </h2>
        <p className="max-w-sm">{t('contact.details')}</p>
        <BookButton shape="round" />
      </div>
      <div aria-hidden="true" className="overflow-hidden">
        <motion.img
          style={{ y: rise }}
          src={logo}
          data-logo
          alt=""
          className="mb-8 w-[min(80vw,100svh)]"
        />
      </div>
    </section>
  )
}
