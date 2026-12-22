import { useTranslation } from 'react-i18next'
import { useSalonTimeFormat } from '../../hooks/useDateFormat.ts'
import { useDuration } from '../../hooks/useDuration.ts'
import { estimate, findProblem, type Estimate, type Selection } from '../../lib/bookingRules.ts'
import { filledButton } from '../buttonLooks.ts'
import BookingColumn from './BookingColumn.tsx'
import Price from '../Price.tsx'

function VisitStart({ start }: { start: number }) {
    const { t } = useTranslation()
    const format = useSalonTimeFormat({
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
    })

    return (
        <p className="max-xs:hidden">
            {t('visitTime.heading')}:{' '}
            <span className="inline-block font-medium">{format(start)}</span>
        </p>
    )
}

function Totals({ price, minutes, start }: Estimate & { start?: number }) {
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
            {start !== undefined && <VisitStart start={start} />}
        </div>
    )
}

type Props = { selection: Selection; start?: number; onReset: () => void; onConfirm?: () => void }

export default function BookingSummary({ selection, start, onReset, onConfirm }: Props) {
    const { t } = useTranslation()
    const problem = findProblem(selection)
    const totals = estimate(selection)
    const hasChoice = Object.values(selection).some(Boolean)

    return (
        <BookingColumn className="booking-summary border-t border-brown bg-beige py-4 leading-snug [@media(min-height:30rem)]:sticky [@media(min-height:30rem)]:bottom-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-3 sm:gap-x-10">
                <div role="status" className="min-w-0 flex-1">
                    {problem && <p>{t(`bookingForm.problem.${problem}`)}</p>}
                    {totals && <Totals {...totals} start={start} />}
                </div>
                {hasChoice && (
                    <button
                        type="button"
                        onClick={onReset}
                        className="text-link -my-2 min-h-11 shrink-0 cursor-pointer"
                    >
                        {t('bookingForm.reset')}
                    </button>
                )}
                {onConfirm && (
                    <button
                        type="button"
                        onClick={onConfirm}
                        className={`${filledButton} max-lg:w-full`}
                    >
                        {t('bookingForm.confirm')}
                    </button>
                )}
            </div>
        </BookingColumn>
    )
}
