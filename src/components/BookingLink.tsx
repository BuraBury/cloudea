import { useTranslation } from 'react-i18next'
import BookingAnchor from './BookingAnchor.tsx'
import SlidingArrow from './SlidingArrow.tsx'

export default function BookingLink() {
    const { t } = useTranslation()

    return (
        <BookingAnchor className="group inline-flex items-center gap-3 border-b border-current py-2.5 whitespace-nowrap">
            {t('booking.heading')}
            <SlidingArrow className="max-sm:hidden" />
        </BookingAnchor>
    )
}
