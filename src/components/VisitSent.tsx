import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useSalonTimeFormat } from '../hooks/useDateFormat.ts'
import { useDuration } from '../hooks/useDuration.ts'
import type { SavedVisit } from '../lib/visitRules.ts'
import BookingBand from './BookingBand.tsx'
import BookingColumn from './BookingColumn.tsx'
import ChosenServices from './ChosenServices.tsx'
import DetailRow from './DetailRow.tsx'
import Price from './Price.tsx'

export default function VisitSent({ visit }: { visit: SavedVisit }) {
    const { t } = useTranslation()
    const heading = useRef<HTMLHeadingElement>(null)
    const kind = visit.expiresAt ? 'requested' : 'confirmed'
    const duration = useDuration(visit.minutes)
    const formatStart = useSalonTimeFormat({
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        hour: 'numeric',
        minute: '2-digit',
    })

    useEffect(() => {
        heading.current?.scrollIntoView()
        heading.current?.focus({ preventScroll: true })
    }, [])

    return (
        <>
            <BookingColumn className="pb-section">
                <h1
                    ref={heading}
                    tabIndex={-1}
                    className="scroll-mt-32 font-script text-heading text-balance wrap-break-word outline-hidden"
                >
                    {t(`visitSent.${kind}.heading`)}
                </h1>
                <p className="mt-4 max-w-2xl leading-relaxed">
                    {t(`visitSent.${kind}.explanation`)}
                </p>
            </BookingColumn>
            <BookingBand>
                <dl className="grid gap-5 leading-snug">
                    <DetailRow label={t('visitTime.heading')}>
                        {formatStart(Date.parse(visit.start))}
                    </DetailRow>
                    <ChosenServices items={visit.items} />
                    <DetailRow label={t('bookingForm.price')}>
                        <Price price={{ kind: 'single', amount: visit.price }} />
                    </DetailRow>
                    <DetailRow label={t('bookingForm.time')}>{duration}</DetailRow>
                </dl>
            </BookingBand>
        </>
    )
}
