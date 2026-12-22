import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import leopard from '../assets/gallery/leopard.webp'
import { lightButton, outlinedButton } from '../components/buttonLooks.ts'
import ExternalLink from '../components/ExternalLink.tsx'
import HeaderLookArea from '../components/HeaderLookArea.tsx'
import FacebookIcon from '../components/icons/FacebookIcon.tsx'
import InstagramIcon from '../components/icons/InstagramIcon.tsx'
import WhatsAppIcon from '../components/icons/WhatsAppIcon.tsx'
import PolicyLinks from '../components/PolicyLinks.tsx'
import { Section, SectionHeading } from '../components/Section.tsx'
import SlidingArrow from '../components/SlidingArrow.tsx'
import { address, bookingPath, facebookUrl, instagramUrl } from '../data/links.ts'
import { useBookingLinks } from '../hooks/useBookingLinks.ts'
import { useLocalizedPath } from '../hooks/useLocalizedPath.ts'

type SocialLinkProps = { href: string; label: string; icon: ReactNode }

function SocialLink({ href, label, icon }: SocialLinkProps) {
    return (
        <ExternalLink
            href={href}
            className="grid size-14 place-items-center rounded-full border border-current transition-colors duration-300 hover:text-blue"
        >
            <span className="sr-only">{label}</span>
            {icon}
        </ExternalLink>
    )
}

export default function Contact() {
    const { t } = useTranslation()
    const bookingHref = useLocalizedPath(bookingPath)
    const bookingLinks = useBookingLinks()

    return (
        <Section
            id="kontakt"
            className="grid scroll-mt-6 auto-rows-fr bg-dark-brown text-beige sm:grid-cols-2 md:scroll-mt-0"
        >
            <div className="relative px-gutter py-section sm:pr-0">
                <HeaderLookArea look="dark" className="sm:hidden" />
                <HeaderLookArea look="half-dark" className="max-sm:hidden" />
                <div className="ml-auto sm:max-w-[calc(var(--container-page)/2)]">
                    <SectionHeading>
                        {t('contact.heading')}{' '}
                        <em className="block font-script text-[1.25em] leading-tight font-normal text-blue not-italic">
                            {t('contact.headingAccent')}
                        </em>
                    </SectionHeading>
                    <h3 className="spaced mt-10">{t('contact.address')}</h3>
                    <address className="mt-4 leading-relaxed not-italic">
                        {address.street}
                        <br />
                        {address.city}
                    </address>
                    <div className="mt-10 grid w-fit gap-4">
                        <a href={bookingHref} className={lightButton}>
                            {t('booking.heading')}
                            <SlidingArrow className="ml-auto" />
                        </a>
                        <ExternalLink href={bookingLinks.booksy} className={outlinedButton}>
                            {t('booking.booksy')}
                            <SlidingArrow className="ml-auto" />
                        </ExternalLink>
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
                        <SocialLink
                            href={bookingLinks.whatsapp}
                            label={t('booking.whatsapp')}
                            icon={<WhatsAppIcon />}
                        />
                    </div>
                    <p className="mt-6">
                        <PolicyLinks className="inline-block py-2.5 underline underline-offset-4 transition-colors duration-300 hover:text-blue" />
                    </p>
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
