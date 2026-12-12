import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '../components/Button.tsx'
import ArrowIcon from '../components/icons/ArrowIcon.tsx'
import FacebookIcon from '../components/icons/FacebookIcon.tsx'
import InstagramIcon from '../components/icons/InstagramIcon.tsx'
import { address, booksyUrl, facebookUrl, instagramUrl } from '../data/links.ts'

type SocialLinkProps = { href: string; label: string; icon: ReactNode }

function SocialLink({ href, label, icon }: SocialLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="grid size-14 place-items-center rounded-full border border-beige transition-colors duration-300 hover:bg-beige hover:text-red"
    >
      {icon}
    </a>
  )
}

export default function Contact() {
  const { t } = useTranslation()

  return (
    <section
      id="kontakt"
      aria-labelledby="kontakt-heading"
      className="flex min-h-svh flex-col items-center justify-center bg-red px-5 pt-28 pb-20 text-center text-beige"
    >
      <h2
        id="kontakt-heading"
        className="font-serif text-[3.25rem] leading-[1.1] text-balance md:text-[7vw]"
      >
        {t('contact.heading')}
      </h2>
      <h3 className="spaced mt-12 md:mt-16">{t('contact.address')}</h3>
      <address className="mt-4 text-lg leading-relaxed not-italic md:text-xl">
        {address.street}
        <br />
        {address.city}
      </address>
      <div className="mt-12 text-lg md:mt-14 md:text-xl">
        <Button href={booksyUrl} text={t('book')} icon={<ArrowIcon />} />
      </div>
      <div className="mt-12 flex gap-4">
        <SocialLink
          href={instagramUrl}
          label={t('contact.instagram')}
          icon={<InstagramIcon />}
        />
        <SocialLink
          href={facebookUrl}
          label={t('contact.facebook')}
          icon={<FacebookIcon />}
        />
      </div>
    </section>
  )
}
