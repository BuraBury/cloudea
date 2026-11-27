import { motion } from 'motion/react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import logo from '../assets/logo.webp'
import BookButton from '../components/BookButton.tsx'
import { address, facebookUrl, instagramUrl } from '../data/links.ts'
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
      className="flex min-h-svh flex-col items-center scroll-mt-16 justify-between gap-10 px-5 pt-10 text-center"
    >
      <div className="flex flex-col items-center gap-8">
        <h2 className="font-display text-taupe text-6xl md:text-8xl">
          {t('contact.heading')}
        </h2>
        <div className="max-w-sm">
          <address className="text-lg not-italic">
            {address.street}
            <br />
            {address.city}
          </address>
          <p className="mt-3 text-sm">{t('contact.hours')}</p>
        </div>
        <a
          href={instagramUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={t('contact.instagram')}
          className="flex items-center gap-2 text-lg underline-offset-4 hover:underline"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="size-6"
          >
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle
              cx="17.2"
              cy="6.8"
              r="1.2"
              fill="currentColor"
              stroke="none"
            />
          </svg>
          @cloudea_nails
        </a>
        <a
          href={facebookUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={t('contact.facebook')}
          className="-mt-4 flex items-center gap-2 text-lg underline-offset-4 hover:underline"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-6"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M15.5 7.5H14a2 2 0 0 0-2 2V21M9.5 13h5" />
          </svg>
          Cloudea nail studio
        </a>
        <BookButton shape="large" />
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
