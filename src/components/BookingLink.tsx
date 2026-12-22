import { useTranslation } from 'react-i18next'
import { bookingPath } from '../data/links.ts'
import { useLocalizedPath } from '../hooks/useLocalizedPath.ts'
import SlidingArrow from './SlidingArrow.tsx'

export default function BookingLink() {
    const { t } = useTranslation()
    const href = useLocalizedPath(bookingPath)

    return (
        <a
            href={href}
            className="group inline-flex items-center gap-3 border-b border-current py-2.5 whitespace-nowrap"
        >
            {t('booking.heading')}
            <SlidingArrow className="max-sm:hidden" />
        </a>
    )
}
