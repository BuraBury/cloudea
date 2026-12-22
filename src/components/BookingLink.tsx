import { useTranslation } from 'react-i18next'
import BookingAnchor from './BookingAnchor.tsx'
import { buttonLooks } from './buttonLooks.ts'
import SlidingArrow from './SlidingArrow.tsx'

export default function BookingLink() {
    const { t } = useTranslation()

    return (
        <BookingAnchor className={buttonLooks.text}>
            {t('booking.heading')}
            <SlidingArrow className="max-sm:hidden" />
        </BookingAnchor>
    )
}
