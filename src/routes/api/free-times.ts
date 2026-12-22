import { createFileRoute, defaultParseSearch } from '@tanstack/react-router'
import { estimate, parseSelection } from '../../lib/bookingRules.ts'
import {
    bookableDays,
    dayMs,
    freeStarts,
    openingHours,
    type Period,
} from '../../lib/calendarRules.ts'
import { readChangedDays } from '../../lib/changedDays.server'
import { createSupabaseClient, databaseTimeout } from '../../lib/supabase.server'

const headers = { 'Cache-Control': 'no-store' }

function visitLength(request: Request) {
    const selection = parseSelection(defaultParseSearch(new URL(request.url).search))
    return selection && estimate(selection)?.minutes
}

async function takenTimes({ start, end }: Period, now: number): Promise<Period[]> {
    const { data } = await createSupabaseClient()
        .from('calendar_entries')
        .select('starts_at, ends_at')
        .in('status', ['blocked', 'requested', 'confirmed'])
        .or(`status.neq.requested,expires_at.is.null,expires_at.gt.${new Date(now).toISOString()}`)
        .lt('starts_at', new Date(end).toISOString())
        .gt('ends_at', new Date(start).toISOString())
        .abortSignal(databaseTimeout())
        .overrideTypes<{ starts_at: string; ends_at: string }[], { merge: false }>()
        .throwOnError()

    return data.map(({ starts_at, ends_at }) => ({
        start: Date.parse(starts_at),
        end: Date.parse(ends_at),
    }))
}

async function findFreeTimes(minutes: number) {
    const now = Date.now()
    const { start, end } = bookableDays(now)
    const [taken, changedDays] = await Promise.all([
        takenTimes({ start: now, end: end + dayMs }, now),
        readChangedDays(start, end),
    ])
    const open = openingHours(now, changedDays)
    return freeStarts({ open, taken, minutes, now }).map((start) => new Date(start).toISOString())
}

export const Route = createFileRoute('/api/free-times')({
    server: {
        handlers: {
            GET: async ({ request }) => {
                const minutes = visitLength(request)
                if (!minutes) return new Response(null, { status: 400, headers })

                try {
                    return Response.json({ starts: await findFreeTimes(minutes) }, { headers })
                } catch (error) {
                    console.error('The free times could not be read', error)
                    return new Response(null, { status: 503, headers })
                }
            },
        },
    },
})
