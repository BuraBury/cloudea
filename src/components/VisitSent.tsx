import { useEffect, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { serviceCategories } from '../data/services.ts'
import { useSalonTimeFormat } from '../hooks/useDateFormat.ts'
import { useDuration } from '../hooks/useDuration.ts'
import type { ChosenItem } from '../lib/bookingRules.ts'
import type { SavedVisit } from '../lib/visitRules.ts'
import BookingBand from './BookingBand.tsx'
import BookingColumn from './BookingColumn.tsx'
import Price from './Price.tsx'

function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div>
            <dt>{label}</dt>
            <dd className="font-medium wrap-break-word">{children}</dd>
        </div>
    )
}

function Item({ item: { id, length, count } }: { item: ChosenItem }) {
    const { t } = useTranslation()

    return (
        <>
            {t(`services.item.${id}`)}
            {length && `, ${length}`}
            {count > 1 && ` × ${count}`}
        </>
    )
}

function ChosenServices({ items }: { items: ChosenItem[] }) {
    const { t } = useTranslation()

    return serviceCategories.map((category) => {
        const chosen = items.filter((item) => category.items.some(({ id }) => id === item.id))
        if (chosen.length === 0) return null
        return (
            <Row key={category.id} label={t(`services.category.${category.id}`)}>
                <ul>
                    {chosen.map((item) => (
                        <li key={item.id}>
                            <Item item={item} />
                        </li>
                    ))}
                </ul>
            </Row>
        )
    })
}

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
                    <Row label={t('visitTime.heading')}>{formatStart(Date.parse(visit.start))}</Row>
                    <ChosenServices items={visit.items} />
                    <Row label={t('bookingForm.price')}>
                        <Price price={{ kind: 'single', amount: visit.price }} />
                    </Row>
                    <Row label={t('bookingForm.time')}>{duration}</Row>
                </dl>
            </BookingBand>
        </>
    )
}
