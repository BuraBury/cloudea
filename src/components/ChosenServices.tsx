import { useTranslation } from 'react-i18next'
import { serviceCategories } from '../data/services.ts'
import type { ChosenItem } from '../lib/bookingRules.ts'
import DetailRow from './DetailRow.tsx'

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

export default function ChosenServices({ items }: { items: ChosenItem[] }) {
    const { t } = useTranslation()

    return serviceCategories.map((category) => {
        const chosen = items.filter((item) => category.items.some(({ id }) => id === item.id))
        if (chosen.length === 0) return null
        return (
            <DetailRow key={category.id} label={t(`services.category.${category.id}`)}>
                <ul>
                    {chosen.map((item) => (
                        <li key={item.id}>
                            <Item item={item} />
                        </li>
                    ))}
                </ul>
            </DetailRow>
        )
    })
}
