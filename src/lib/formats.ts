import type { Language } from '../i18n/languages.ts'
import { salonTimeZone, type Hours } from './calendarRules.ts'

export const fullDay = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
} as const satisfies Intl.DateTimeFormatOptions

export const hourAndMinute = {
    hour: 'numeric',
    minute: '2-digit',
} as const satisfies Intl.DateTimeFormatOptions

export const dayAndHour = { ...fullDay, ...hourAndMinute }

const salonFormat = (language: Language) =>
    new Intl.DateTimeFormat(language, { ...dayAndHour, timeZone: salonTimeZone })

// Created while the Worker starts, because that takes too much of the 10 ms allowed per run.
const salonFormats: Record<Language, Intl.DateTimeFormat> = {
    pl: salonFormat('pl'),
    de: salonFormat('de'),
}

export const formatSalonDayAndHour = (language: Language, time: string) =>
    salonFormats[language].format(Date.parse(time))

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

export const openingHours = ({ opens, closes }: Hours) =>
    `${clockTime(opens * 60)}–${clockTime(closes * 60)}`
