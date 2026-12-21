import { useTranslation } from 'react-i18next'
import { salonTimeZone } from '../lib/calendarRules.ts'

function useDateFormat(options: Intl.DateTimeFormatOptions) {
    const { i18n } = useTranslation()
    return new Intl.DateTimeFormat(i18n.language, options).format
}

export const useSalonTimeFormat = (options: Intl.DateTimeFormatOptions) =>
    useDateFormat({ ...options, timeZone: salonTimeZone })

export const useDayFormat = (options: Intl.DateTimeFormatOptions) =>
    useDateFormat({ ...options, timeZone: 'UTC' })
