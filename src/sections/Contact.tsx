import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import leopard from '../assets/gallery/leopard.webp'
import Button from '../components/Button.tsx'
import HeaderLookArea from '../components/HeaderLookArea.tsx'
import ArrowIcon from '../components/icons/ArrowIcon.tsx'
import FacebookIcon from '../components/icons/FacebookIcon.tsx'
import InstagramIcon from '../components/icons/InstagramIcon.tsx'
import { Section, SectionHeading } from '../components/Section.tsx'
import { address, booksyUrl, facebookUrl, instagramUrl } from '../data/links.ts'

type SocialLinkProps = { href: string; label: string; icon: ReactNode }

function SocialLink({ href, label, icon }: SocialLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="grid size-14 place-items-center rounded-full border border-current transition-colors duration-300 hover:text-blue"
    >
      {icon}
    </a>
  )
}

export default function Contact() {
  const { t } = useTranslation()

  return (
    <Section
      id="kontakt"
      className="grid auto-rows-fr bg-dark-brown text-beige sm:grid-cols-2"
    >
      <div className="relative px-gutter py-section sm:pr-0">
        <HeaderLookArea look="dark" className="sm:hidden" />
        <HeaderLookArea look="half-dark" className="max-sm:hidden" />
        <div className="ml-auto sm:max-w-[calc(var(--container-page)/2)]">
          <SectionHeading sectionId="kontakt">
            {t('contact.heading')}{' '}
            <em className="block text-blue">{t('contact.headingAccent')}</em>
          </SectionHeading>
          <h3 className="spaced mt-10">{t('contact.address')}</h3>
          <address className="mt-4 leading-relaxed not-italic">
            {address.street}
            <br />
            {address.city}
          </address>
          <div className="mt-10">
            <Button
              href={booksyUrl}
              text={t('book')}
              icon={<ArrowIcon />}
              variant="filled"
            />
          </div>
          <div className="mt-10 flex gap-4">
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
        </div>
      </div>
      <div className="relative">
        <img
          src={leopard}
          alt={t('contact.photoAlt')}
          width={1200}
          height={1600}
          loading="lazy"
          className="absolute inset-0 size-full object-cover object-[50%_45%]"
        />
      </div>
    </Section>
  )
}
