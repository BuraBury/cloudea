export const salonTimeZone = 'Europe/Warsaw'

export const minuteMs = 60_000
export const hourMs = 60 * minuteMs
export const dayMs = 24 * hourMs

const startEvery = 30 * minuteMs
const shortestNotice = 24 * hourMs
const daysAhead = 8 * 7

const weekdays = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
] as const

type Weekday = (typeof weekdays)[number]
export type Hours = { opens: number; closes: number }
export type ChangedDay = { day: number; hours: Hours | null }

// A weekday that is missing here is closed.
export const weeklyHours: Partial<Record<Weekday, Hours>> = {
    friday: { opens: 8, closes: 20 },
    saturday: { opens: 8, closes: 20 },
}

export type Period = { start: number; end: number }
export type VisitDay = { day: number; starts: number[] }

const salonClock = new Intl.DateTimeFormat('en', {
    timeZone: salonTimeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
})

// Salon time is counted as if it were UTC, where every day has 24 hours.
function toSalonTime(instant: number) {
    const parts = salonClock.formatToParts(instant)
    const valueOf = (type: Intl.DateTimeFormatPartTypes) =>
        Number(parts.find((part) => part.type === type)!.value)

    return Date.UTC(
        valueOf('year'),
        valueOf('month') - 1,
        valueOf('day'),
        valueOf('hour'),
        valueOf('minute'),
    )
}

// Exact from 4:00 on, because the clocks change at night.
const toInstant = (salonTime: number) => 2 * salonTime - toSalonTime(salonTime)

export const salonDay = (instant: number) => Math.floor(toSalonTime(instant) / dayMs) * dayMs

export const salonMinutes = (instant: number) =>
    (toSalonTime(instant) - salonDay(instant)) / minuteMs

export const minutesBetween = (start: string, end: string) =>
    (Date.parse(end) - Date.parse(start)) / minuteMs

export const salonInstant = (day: number, minutes: number) => toInstant(day + minutes * minuteMs)

export const dateOf = (day: number) => new Date(day).toISOString().slice(0, 10)

export const bookableDays = (now: number): Period => ({
    start: salonDay(now) + dayMs,
    end: salonDay(now) + daysAhead * dayMs,
})

export const usualHours = (day: number): Hours | null =>
    weeklyHours[weekdays[new Date(day).getUTCDay()]] ?? null

export function hoursOn(day: number, changedDays: ChangedDay[]) {
    const change = changedDays.find((changed) => changed.day === day)
    return change ? change.hours : usualHours(day)
}

export function openingHours(now: number, changedDays: ChangedDay[]): Period[] {
    const { start } = bookableDays(now)

    return Array.from({ length: daysAhead }, (_, index) => start + index * dayMs).flatMap((day) => {
        const hours = hoursOn(day, changedDays)
        if (!hours) return []
        return {
            start: toInstant(day + hours.opens * hourMs),
            end: toInstant(day + hours.closes * hourMs),
        }
    })
}

function startsWithin({ start, end }: Period, length: number) {
    const count = Math.max(0, Math.floor((end - start - length) / startEvery) + 1)
    return Array.from({ length: count }, (_, index) => start + index * startEvery)
}

type VisitRequest = { open: Period[]; taken: Period[]; minutes: number; now: number }

export function freeStarts({ open, taken, minutes, now }: VisitRequest) {
    const length = minutes * minuteMs
    const isFree = (start: number) =>
        taken.every((entry) => start + length <= entry.start || start >= entry.end)

    return open
        .flatMap((hours) => startsWithin(hours, length))
        .filter((start) => start >= now + shortestNotice && isFree(start))
}

type BookableStart = { start: number; minutes: number; now: number; changedDays: ChangedDay[] }

export const isBookable = ({ start, minutes, now, changedDays }: BookableStart) =>
    freeStarts({ open: openingHours(now, changedDays), taken: [], minutes, now }).includes(start)

export function visitDays(starts: number[]): VisitDay[] {
    const days = new Map<number, number[]>()
    for (const start of starts) {
        const day = salonDay(start)
        days.set(day, [...(days.get(day) ?? []), start])
    }
    return [...days].map(([day, dayStarts]) => ({ day, starts: dayStarts }))
}
