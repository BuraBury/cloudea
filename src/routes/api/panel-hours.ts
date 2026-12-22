import { createFileRoute } from '@tanstack/react-router'
import { dateOf, dayMs, salonDay } from '../../lib/calendarRules.ts'
import { panelOnly } from '../../lib/panel.server'
import {
    areHours,
    longestSpan,
    type ChangeResult,
    type HoursChange,
} from '../../lib/panelCalendar.ts'
import { answerChange } from '../../lib/panelChanges.server'
import { createSupabaseClient, databaseTimeout } from '../../lib/supabase.server'

const isDate = (date: unknown): date is string =>
    typeof date === 'string' &&
    /^\d{4}-\d\d-\d\d$/.test(date) &&
    !Number.isNaN(Date.parse(date)) &&
    dateOf(Date.parse(date)) === date

function isUpcomingSpan(from: string, to: string) {
    const start = Date.parse(from)
    const length = Date.parse(to) - start
    return start >= salonDay(Date.now()) && length >= 0 && length < longestSpan
}

type Body = { [Key in keyof HoursChange]?: unknown }

async function readChange(request: Request): Promise<HoursChange | undefined> {
    const body = await request.json<Body | null>().catch(() => null)
    const { from, to, hours } = body ?? {}
    if (!isDate(from) || !isDate(to) || !isUpcomingSpan(from, to)) return
    if (hours === 'closed' || hours === 'usual') return { from, to, hours }

    const { opens, closes } = Object(hours)
    const custom = { opens, closes }
    if (areHours(custom)) return { from, to, hours: custom }
}

function datesBetween(from: string, to: string) {
    const start = Date.parse(from)
    const count = (Date.parse(to) - start) / dayMs + 1
    return Array.from({ length: count }, (_, index) => dateOf(start + index * dayMs))
}

function saving({ from, to, hours }: HoursChange) {
    const changedDays = createSupabaseClient().from('changed_days')
    if (hours === 'usual') return changedDays.delete().gte('day', from).lte('day', to)
    const { opens, closes } = hours === 'closed' ? { opens: null, closes: null } : hours
    return changedDays.upsert(datesBetween(from, to).map((day) => ({ day, opens, closes })))
}

async function saveChange(change: HoursChange): Promise<ChangeResult> {
    const { error } = await saving(change).abortSignal(databaseTimeout())
    if (!error) return {}
    console.error('The opening hours could not be changed', error)
    return { problem: 'unavailable' }
}

export const Route = createFileRoute('/api/panel/hours')({
    server: {
        middleware: [panelOnly],
        handlers: {
            POST: async ({ request }) => {
                const change = await readChange(request)
                return answerChange(
                    change ? await saveChange(change) : { problem: 'invalidChange' },
                )
            },
        },
    },
})
