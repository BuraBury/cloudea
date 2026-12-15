import { useId, useRef, type CSSProperties, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useBookingLinks } from '../hooks/useBookingLinks.ts'
import { headerHeight } from '../hooks/useHeaderLook.ts'
import ExternalLink from './ExternalLink.tsx'
import IconButton from './IconButton.tsx'
import CalendarIcon from './icons/CalendarIcon.tsx'
import ChevronIcon from './icons/ChevronIcon.tsx'
import CloseIcon from './icons/CloseIcon.tsx'
import WhatsAppIcon from './icons/WhatsAppIcon.tsx'
import SlidingArrow from './SlidingArrow.tsx'

type OptionProps = {
    href: string
    icon: ReactNode
    label: string
    hint: string
    onClick: () => void
}

function BookingOption({ href, icon, label, hint, onClick }: OptionProps) {
    return (
        <ExternalLink
            href={href}
            onClick={onClick}
            className="group flex items-center gap-4 px-gutter py-4 -outline-offset-4! transition-colors duration-300 hover:bg-grey/50"
        >
            {icon}
            <span className="flex-1">
                <span className="block font-medium">{label}</span>{' '}
                <span className="block text-sm text-brown/80">{hint}</span>
            </span>
            <SlidingArrow />
        </ExternalLink>
    )
}

export default function BookingMenu() {
    const { t } = useTranslation()
    const bookingLinks = useBookingLinks()
    const menu = useRef<HTMLDivElement>(null)
    const menuId = useId()
    const close = () => menu.current!.hidePopover()

    return (
        <div className="group/booking">
            <button
                type="button"
                popoverTarget={menuId}
                className="inline-flex cursor-pointer items-center gap-2 border-b border-current py-2.5 whitespace-nowrap"
            >
                {t('booking.heading')}
                <ChevronIcon className="transition-transform duration-300 group-has-[:popover-open]/booking:rotate-180 motion-reduce:transition-none max-sm:hidden" />
            </button>
            <div
                ref={menu}
                id={menuId}
                popover="auto"
                role="group"
                aria-label={t('booking.heading')}
                style={{ '--header-height': `${headerHeight}px` } as CSSProperties}
                className="fading-overlay [--slide-from:-0.5rem] max-sm:[--slide-from:100%] inset-x-0 top-auto bottom-0 w-full bg-beige text-base text-brown max-sm:backdrop:bg-dark-brown/70 sm:top-[calc(var(--header-height)+0.5rem)] sm:right-gutter sm:bottom-auto sm:left-auto sm:w-84 sm:rounded-xs sm:border sm:border-brown/15 sm:shadow-lg sm:shadow-dark-brown/10"
            >
                <div className="flex items-center justify-between gap-4 p-gutter sm:hidden">
                    <p className="text-2xl font-medium">{t('booking.heading')}</p>
                    <IconButton label={t('close')} icon={<CloseIcon />} onClick={close} />
                </div>
                <div className="divide-y divide-grey max-sm:border-t max-sm:border-grey max-sm:pb-4">
                    <BookingOption
                        href={bookingLinks.booksy}
                        icon={<CalendarIcon />}
                        label={t('booking.booksy')}
                        hint={t('booking.booksyHint')}
                        onClick={close}
                    />
                    <BookingOption
                        href={bookingLinks.whatsapp}
                        icon={<WhatsAppIcon />}
                        label={t('booking.whatsapp')}
                        hint={t('booking.whatsappHint')}
                        onClick={close}
                    />
                </div>
            </div>
        </div>
    )
}
