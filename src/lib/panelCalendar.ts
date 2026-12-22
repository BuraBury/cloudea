import {
    dayMs,
    freeStarts,
    openingHours,
    salonDay,
    salonMinutes,
    usualHours,
    type ChangedDay,
    type Hours,
    type Period,
} from './calendarRules.ts'
import { dayOf, type PanelVisit } from './panelRules.ts'

const shortestVisit = 30
export const blockStep = 15
export const hoursStep = 30
export const earliest = 6 * 60
export const latest = 22 * 60
export const usualBlock = 150
export const longestNote = 200
export const longestSpan = 366 * dayMs

export type PanelBlock = { id: number; start: string; minutes: number; note: string | null }

export type PanelCalendar = {
    visits: PanelVisit[]
    blocks: PanelBlock[]
    changedDays: ChangedDay[]
    needsTour: boolean
}

export type BlockChange =
    | { change: 'save'; id?: number; start: string; minutes: number; note: string }
    | { change: 'remove'; id: number }

export type InTheWay = {
    status: 'blocked' | 'requested' | 'confirmed'
    name: string | null
    start: string
    minutes: number
}

export type DayHours = Hours | 'closed' | 'usual'

export type HoursChange = { from: string; to: string; hours: DayHours }

export const changeProblemStatuses = {
    invalidChange: 400,
    notFound: 409,
    timeTaken: 409,
    upcomingVisit: 409,
    unavailable: 503,
} as const

export type ChangeResult = {
    problem?: keyof typeof changeProblemStatuses
    inTheWay?: InTheWay[]
}

export const isBlockLength = (minutes: unknown): minutes is number =>
    typeof minutes === 'number' &&
    minutes >= blockStep &&
    minutes <= longestSpan / 60_000 &&
    minutes % blockStep === 0

const isOpeningTime = (hour: unknown): hour is number =>
    typeof hour === 'number' &&
    hour * 60 >= earliest &&
    hour * 60 <= latest &&
    (hour * 60) % hoursStep === 0

export const areHours = (hours: { opens?: unknown; closes?: unknown }): hours is Hours =>
    isOpeningTime(hours.opens) && isOpeningTime(hours.closes) && hours.opens < hours.closes

const hoursIn = (hours: DayHours, day: number) => {
    if (hours === 'closed') return null
    return hours === 'usual' ? usualHours(day) : hours
}

export const visitsOutside = (visits: PanelVisit[], days: Period, chosen: DayHours) =>
    visits.filter((visit) => {
        const day = dayOf(visit)
        if (day < days.start || day > days.end) return false
        const hours = hoursIn(chosen, day)
        const start = salonMinutes(Date.parse(visit.start))
        return !hours || start < hours.opens * 60 || start + visit.minutes > hours.closes * 60
    })

export type TimeRangeValue = { from: number; to: number }

export const movedTo = (start: number, { from, to }: TimeRangeValue): TimeRangeValue => ({
    from: start,
    to: Math.min(start + to - from, latest),
})

export const wholeDay: TimeRangeValue = { from: earliest, to: latest }

export const entryEnd = ({ start, minutes }: Pick<PanelBlock, 'start' | 'minutes'>) =>
    Date.parse(start) + minutes * 60_000

export const rangeOf = (block: PanelBlock): TimeRangeValue => ({
    from: salonMinutes(Date.parse(block.start)),
    to: salonMinutes(entryEnd(block)),
})

export const isWholeDay = ({ from, to }: TimeRangeValue) =>
    from === wholeDay.from && to === wholeDay.to

export type PanelDay = {
    day: number
    visits: PanelVisit[]
    blocks: PanelBlock[]
    change?: ChangedDay
}

export function panelDays({ visits, blocks, changedDays }: PanelCalendar): PanelDay[] {
    const days = new Set([...visits, ...blocks].map(dayOf))
    for (const { day, hours } of changedDays) {
        if (hours || usualHours(day)) days.add(day)
    }

    return [...days]
        .sort((one, other) => one - other)
        .map((day) => ({
            day,
            visits: visits.filter((visit) => dayOf(visit) === day),
            blocks: blocks.filter((block) => dayOf(block) === day),
            change: changedDays.find((changed) => changed.day === day),
        }))
}

const nextStart = (now: number) => Math.ceil(salonMinutes(now) / blockStep) * blockStep

export function nextOpenDay(now: number, changedDays: ChangedDay[]) {
    const changes = new Map(changedDays.map(({ day, hours }) => [day, hours]))
    const today = salonDay(now)
    const week = [0, 1, 2, 3, 4, 5, 6].map((days) => today + days * dayMs)
    const isStillOpen = (day: number) => {
        const hours = changes.has(day) ? changes.get(day) : usualHours(day)
        return hours && (day > today || nextStart(now) < hours.closes * 60)
    }
    return week.find(isStillOpen) ?? today + dayMs
}

export function suggestedRange(day: number, hours: Hours | null, now: number): TimeRangeValue {
    const opening = hours ? Math.max(hours.opens * 60, earliest) : 8 * 60
    const soonest = day === salonDay(now) ? Math.max(opening, nextStart(now)) : opening
    const from = Math.min(soonest, latest - blockStep)
    return { from, to: Math.min(from + usualBlock, latest) }
}

export function daysWithFreeTimes({ visits, blocks, changedDays }: PanelCalendar, now: number) {
    const taken = [...visits, ...blocks].map((entry) => ({
        start: Date.parse(entry.start),
        end: entryEnd(entry),
    }))
    const open = openingHours(now, changedDays)
    return new Set(freeStarts({ open, taken, minutes: shortestVisit, now }).map(salonDay))
}
