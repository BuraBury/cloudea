import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { SavedVisit } from '../lib/visitRules.ts'
import BookingBand from './BookingBand.tsx'
import BookingColumn from './BookingColumn.tsx'
import VisitRows from './VisitRows.tsx'

export default function VisitSent({ visit }: { visit: SavedVisit }) {
    const { t } = useTranslation()
    const heading = useRef<HTMLHeadingElement>(null)
    const kind = visit.expiresAt ? 'requested' : 'confirmed'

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
                    <VisitRows
                        start={Date.parse(visit.start)}
                        items={visit.items}
                        price={visit.price}
                        minutes={visit.minutes}
                    />
                </dl>
            </BookingBand>
        </>
    )
}
