import { useTranslation } from 'react-i18next'
import { useSalonTimeFormat } from '../hooks/useDateFormat.ts'
import { useDuration } from '../hooks/useDuration.ts'
import type { ChosenItem, Estimate } from '../lib/bookingRules.ts'
import ChosenServices from './ChosenServices.tsx'
import DetailRow from './DetailRow.tsx'
import Price from './Price.tsx'

type Props = Estimate & { start: number; items: ChosenItem[] }

export default function VisitRows({ start, items, price, minutes }: Props) {
    const { t } = useTranslation()
    const duration = useDuration(minutes)
    const formatStart = useSalonTimeFormat({
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        hour: 'numeric',
        minute: '2-digit',
    })

    return (
        <>
            <DetailRow label={t('visitTime.heading')}>{formatStart(start)}</DetailRow>
            <ChosenServices items={items} />
            <DetailRow label={t('bookingForm.price')}>
                <Price price={{ kind: 'single', amount: price }} />
            </DetailRow>
            <DetailRow label={t('bookingForm.time')}>{duration}</DetailRow>
        </>
    )
}
