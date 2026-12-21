import { useTranslation } from 'react-i18next'

export function useDuration(minutes: number) {
    const { i18n } = useTranslation()
    const format = (value: number, unit: 'hour' | 'minute') =>
        new Intl.NumberFormat(i18n.language, {
            style: 'unit',
            unit,
            unitDisplay: 'short',
        }).format(value)

    const hours = Math.floor(minutes / 60)
    const rest = minutes % 60
    return [hours > 0 && format(hours, 'hour'), rest > 0 && format(rest, 'minute')]
        .filter(Boolean)
        .join(' ')
}
