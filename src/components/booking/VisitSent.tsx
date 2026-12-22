import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { carePath } from '../../data/links.ts'
import { useLocalizedPath } from '../../hooks/useLocalizedPath.ts'
import type { SavedVisit } from '../../lib/visitRules.ts'
import { wideButton } from '../buttonLooks.ts'
import BookingBand from './BookingBand.tsx'
import BookingColumn from './BookingColumn.tsx'
import SlidingArrow from '../SlidingArrow.tsx'
import VisitRows from './VisitRows.tsx'

function NextSteps() {
    const { t } = useTranslation()

    return (
        <div className="mt-10 grid max-w-md justify-items-start gap-6">
            <a
                href={useLocalizedPath(carePath)}
                className="group flex min-h-11 items-center gap-3 border-b border-current"
            >
                {t('visitSent.care')}
                <SlidingArrow />
            </a>
            <a href={useLocalizedPath('/')} className={wideButton}>
                {t('notFound.back')}
            </a>
        </div>
    )
}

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
                <p className="mt-4 leading-relaxed text-pretty">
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
                <NextSteps />
            </BookingBand>
        </>
    )
}
