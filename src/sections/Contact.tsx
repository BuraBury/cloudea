import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import BookButton from '../components/BookButton.tsx'
import Icon from '../components/Icon.tsx'
import Sheet from '../components/Sheet.tsx'
import { address, facebookUrl, instagramUrl } from '../data/links.ts'

type SocialLinkProps = {
  href: string
  label: string
  name: string
  children: ReactNode
}

function SocialLink({ href, label, name, children }: SocialLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="flex items-center gap-2 text-lg underline-offset-4 hover:underline"
    >
      <Icon>{children}</Icon>
      {name}
    </a>
  )
}

export default function Contact() {
  const { t } = useTranslation()

  return (
    <Sheet
      id="kontakt"
      // Pulled up one screen to slide over the pinned reasons circle.
      className="flex min-h-svh flex-col items-center justify-center gap-8 px-5 py-24 text-center motion-safe:-mt-[100svh]"
    >
      <h2 className="font-serif text-white text-6xl md:text-8xl">
        {t('contact.heading')}
      </h2>
      <address className="text-lg not-italic">
        {address.street}
        <br />
        {address.city}
      </address>
      <div className="flex flex-col items-center gap-4">
        <SocialLink
          href={instagramUrl}
          label={t('contact.instagram')}
          name="@cloudea_nails"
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
        </SocialLink>
        <SocialLink
          href={facebookUrl}
          label={t('contact.facebook')}
          name="Cloudea nail studio"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M15.5 7.5H14a2 2 0 0 0-2 2V21M9.5 13h5" />
        </SocialLink>
      </div>
      <BookButton size="large" />
    </Sheet>
  )
}
