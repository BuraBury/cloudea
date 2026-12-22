import { useTranslation } from 'react-i18next'
import { headerHeight, useHeaderLook, type InitialLook } from '../hooks/useHeaderLook.ts'
import { useLocalizedPath } from '../hooks/useLocalizedPath.ts'
import BookingLink from './BookingLink.tsx'
import Emblem from './Emblem.tsx'
import LanguageSwitcher from './LanguageSwitcher.tsx'
import Logo from './Logo.tsx'

const onDark = 'text-beige [@media(prefers-reduced-transparency:reduce)]:text-brown'

const looks = {
    glass: { glass: '', logo: '', actions: '' },
    clear: { glass: 'opacity-0', logo: 'invisible opacity-0', actions: '' },
    'clear-over-hero': {
        glass: 'opacity-0 solid-below-hero',
        logo: 'invisible opacity-0 solid-below-hero',
        actions: '',
    },
    dark: {
        glass: '[--glass-color:var(--color-dark-brown)]',
        logo: onDark,
        actions: onDark,
    },
    'half-dark': { glass: '[--glass-tint:30%]', logo: onDark, actions: '' },
}

const partOfHeader = (part: string) => ({
    viewTransitionName: `header-${part}`,
    viewTransitionClass: 'header',
})

type Props = { initialLook?: InitialLook; hasBookingLink?: boolean }

export default function Header({ initialLook = 'glass', hasBookingLink = true }: Props) {
    const { t } = useTranslation()
    const homePath = useLocalizedPath('/')
    const look = looks[useHeaderLook(initialLook)]

    return (
        <header
            style={{ height: headerHeight }}
            className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-gutter sm:gap-4"
        >
            <div
                aria-hidden="true"
                style={partOfHeader('glass')}
                className={`glass absolute inset-0 -z-10 transition-[opacity,background-color] duration-500 ${look.glass}`}
            />
            <a
                href={`${homePath}#top`}
                aria-label={t('brand.short')}
                style={partOfHeader('logo')}
                className={`shrink-0 transition-[color,opacity,visibility] duration-500 ${look.logo}`}
            >
                <Logo className="h-auto w-45 max-[24.375rem]:hidden" />
                <Emblem className="h-13 w-auto min-[24.375rem]:hidden" />
            </a>
            <div
                style={partOfHeader('actions')}
                className={`flex shrink-0 items-center gap-2 text-sm transition-colors duration-500 sm:gap-4 md:gap-14 md:text-base ${look.actions}`}
            >
                <LanguageSwitcher />
                {hasBookingLink && <BookingLink />}
            </div>
        </header>
    )
}
