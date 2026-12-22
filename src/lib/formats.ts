import { salonTimeZone } from './calendarRules.ts'

export const dayAndHour = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: 'numeric',
    minute: '2-digit',
} as const satisfies Intl.DateTimeFormatOptions

export const formatSalonDayAndHour = (language: string, time: string) =>
    new Intl.DateTimeFormat(language, { ...dayAndHour, timeZone: salonTimeZone }).format(
        Date.parse(time),
    )

export const currencyFormat = (language: string) =>
    new Intl.NumberFormat(language, {
        style: 'currency',
        currency: 'PLN',
        trailingZeroDisplay: 'stripIfInteger',
    })

export function formatDuration(language: string, minutes: number) {
    const format = (value: number, unit: 'hour' | 'minute') =>
        new Intl.NumberFormat(language, {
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

export const clockTime = (minutes: number) =>
    `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`
