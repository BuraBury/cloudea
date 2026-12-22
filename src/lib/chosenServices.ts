import type { TFunction } from 'i18next'
import { serviceCategories } from '../data/services.ts'
import type { ChosenItem } from './bookingRules.ts'

export const chosenByCategory = (items: ChosenItem[]) =>
    serviceCategories
        .map((category) => ({
            id: category.id,
            chosen: items.filter((item) => category.items.some(({ id }) => id === item.id)),
        }))
        .filter(({ chosen }) => chosen.length > 0)

export const itemLabel = (t: TFunction, { id, length, count }: ChosenItem) =>
    [t(`services.item.${id}`), length && `, ${length}`, count > 1 && ` × ${count}`]
        .filter(Boolean)
        .join('')
