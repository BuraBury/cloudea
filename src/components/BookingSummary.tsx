import { useTranslation } from 'react-i18next'
import { estimate, findProblem, type Estimate, type Selection } from '../lib/bookingRules.ts'
import Price from './Price.tsx'

function useDuration(minutes: number) {
    const { i18n } = useTranslation()
    const format = (value: number, unit: 'hour' | 'minute') =>
        new Intl.NumberFormat(i18n.language, {
            style: 'unit',
            unit,
            unitDisplay: 'long',
        }).format(value)

    const hours = Math.floor(minutes / 60)
    const rest = minutes % 60
    return [hours > 0 && format(hours, 'hour'), rest > 0 && format(rest, 'minute')]
        .filter(Boolean)
        .join(' ')
}

function Totals({ price, minutes }: Estimate) {
    const { t } = useTranslation()
    const duration = useDuration(minutes)

    return (
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1">
            <p>
                {t('bookingForm.price')}:{' '}
                <span className="inline-block font-medium">
                    <Price price={{ kind: 'single', amount: price }} />
                </span>
            </p>
            <p>
                {t('bookingForm.time')}:{' '}
                <span className="inline-block font-medium">{duration}</span>
            </p>
        </div>
    )
}

export default function BookingSummary({ selection }: { selection: Selection }) {
    const { t } = useTranslation()
    const problem = findProblem(selection)
    const totals = estimate(selection)

    return (
        <div
            role="status"
            className="booking-summary mt-section border-t border-brown bg-beige py-4 leading-snug [@media(min-height:30rem)]:sticky [@media(min-height:30rem)]:bottom-0"
        >
            {problem && <p>{t(`bookingForm.problem.${problem}`)}</p>}
            {totals && <Totals {...totals} />}
        </div>
    )
}
