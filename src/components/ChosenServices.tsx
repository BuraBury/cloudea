import { useTranslation } from 'react-i18next'
import type { ChosenItem } from '../lib/bookingRules.ts'
import { chosenByCategory, itemLabel } from '../lib/chosenServices.ts'
import DetailRow from './DetailRow.tsx'

export default function ChosenServices({ items }: { items: ChosenItem[] }) {
    const { t } = useTranslation()

    return chosenByCategory(items).map(({ id, chosen }) => (
        <DetailRow key={id} label={t(`services.category.${id}`)}>
            <ul>
                {chosen.map((item) => (
                    <li key={item.id}>{itemLabel(t, item)}</li>
                ))}
            </ul>
        </DetailRow>
    ))
}
