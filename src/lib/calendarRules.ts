export const salonTimeZone = 'Europe/Warsaw'

const minuteMs = 60_000
const hourMs = 60 * minuteMs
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

// A weekday that is missing here is closed.
export const weeklyHours: Partial<Record<Weekday, { opens: number; closes: number }>> = {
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

export const bookableDays = (now: number): Period => ({
    start: salonDay(now) + dayMs,
    end: salonDay(now) + daysAhead * dayMs,
})

function openingHoursOn(day: number): Period[] {
    const hours = weeklyHours[weekdays[new Date(day).getUTCDay()]]
    if (!hours) return []
    return [
        {
            start: toInstant(day + hours.opens * hourMs),
            end: toInstant(day + hours.closes * hourMs),
        },
    ]
}

export function openingHours(now: number) {
    const { start } = bookableDays(now)
    return Array.from({ length: daysAhead }, (_, index) => start + index * dayMs).flatMap(
        openingHoursOn,
    )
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

export const isBookable = (start: number, minutes: number, now: number) =>
    freeStarts({ open: openingHours(now), taken: [], minutes, now }).includes(start)

export function visitDays(starts: number[]): VisitDay[] {
    const days = new Map<number, number[]>()
    for (const start of starts) {
        const day = salonDay(start)
        days.set(day, [...(days.get(day) ?? []), start])
    }
    return [...days].map(([day, dayStarts]) => ({ day, starts: dayStarts }))
}
