import { dayMs } from './calendarRules.ts'

const daysOfWeek = [0, 1, 2, 3, 4, 5, 6]
const mostWeeks = [0, 1, 2, 3, 4, 5]

// Days and months are midnights in UTC, so format them with that time zone.
export function monthOf(day: number, shift = 0) {
    const date = new Date(day)
    return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + shift)
}

export function weeksOf(month: number) {
    const daysSinceMonday = (new Date(month).getUTCDay() + 6) % 7
    const firstMonday = month - daysSinceMonday * dayMs
    return mostWeeks
        .map((week) => firstMonday + week * 7 * dayMs)
        .filter((monday) => monday < monthOf(month, 1))
        .map((monday) => daysOfWeek.map((weekday) => monday + weekday * dayMs))
}
