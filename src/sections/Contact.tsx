import { useTranslation } from 'react-i18next'
import BookButton from '../components/BookButton.tsx'
import { address, facebookUrl, instagramUrl } from '../data/links.ts'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'

export default function Contact() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()

  return (
    <section
      id="kontakt"
      // Pulled up one screen to slide over the pinned reasons circle.
      className={`sheet flex min-h-svh flex-col items-center justify-center px-5 py-24 text-center ${reduced ? '' : '-mt-[100svh]'}`}
    >
      <div
        aria-hidden="true"
        className="glass inset-x-0 top-0 h-svh [--glass:var(--color-deep)] [--tint:68%]"
      />
      <div className="flex flex-col items-center gap-8">
        <h2 className="font-serif text-white text-6xl md:text-8xl">
          {t('contact.heading')}
        </h2>
        <address className="text-lg not-italic">
          {address.street}
          <br />
          {address.city}
        </address>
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
        <BookButton size="large" />
      </div>
    </section>
  )
}
