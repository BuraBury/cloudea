import { createFileRoute } from '@tanstack/react-router'
import { panelOnly } from '../../lib/panel.server'
import {
    isBlockLength,
    longestNote,
    type BlockChange,
    type ChangeResult,
} from '../../lib/panelCalendar.ts'
import { answerChange } from '../../lib/panelChanges.server'
import { createSupabaseClient, databaseTimeout } from '../../lib/supabase.server'
import { tidy } from '../../lib/visitRules.ts'

const minuteMs = 60_000

type Body = { [Key in 'change' | 'id' | 'start' | 'minutes' | 'note']?: unknown }

const isId = (id: unknown): id is number => Number.isSafeInteger(id)

async function readChange(request: Request): Promise<BlockChange | undefined> {
    const body = await request.json<Body | null>().catch(() => null)
    const id = body?.id
    if (id !== undefined && !isId(id)) return
    if (body?.change === 'remove' && id !== undefined) return { change: 'remove', id }

    const start = Date.parse(String(body?.start))
    const minutes = body?.minutes
    const note = tidy(body?.note)
    if (body?.change !== 'save' || !isBlockLength(minutes) || note.length > longestNote) return
    if (!(start + minutes * minuteMs > Date.now())) return
    return { change: 'save', id, start: new Date(start).toISOString(), minutes, note }
}

function saving(change: BlockChange) {
    const supabase = createSupabaseClient()
    if (change.change === 'remove') {
        return supabase
            .from('calendar_entries')
            .delete()
            .eq('id', change.id)
            .eq('status', 'blocked')
    }
    const end = Date.parse(change.start) + change.minutes * minuteMs
    return supabase.rpc('save_block', {
        entry: change.id ?? null,
        saved_at: new Date().toISOString(),
        block_start: change.start,
        block_end: new Date(end).toISOString(),
        block_note: change.note || null,
    })
}

async function saveChange(change: BlockChange): Promise<ChangeResult> {
    const { data, error } = await saving(change).abortSignal(databaseTimeout())
    if (!error) return data ?? {}
    // The other parts of the error can repeat the note.
    console.error('A block could not be changed', error.code)
    return { problem: 'unavailable' }
}

export const Route = createFileRoute('/api/panel/blocks')({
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
