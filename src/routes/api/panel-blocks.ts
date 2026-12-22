import { createFileRoute } from '@tanstack/react-router'
import { readBody, readTime } from '../../lib/answers.server'
import { minuteMs } from '../../lib/calendarRules.ts'
import { logError } from '../../lib/errors.server'
import { panelOnly } from '../../lib/panel.server'
import {
    entryEnd,
    isBlockLength,
    longestNote,
    type BlockChange,
    type ChangeResult,
} from '../../lib/panelCalendar.ts'
import { answerChange } from '../../lib/panelChanges.server'
import { isId } from '../../lib/panelRules.ts'
import { createSupabaseClient, databaseTimeout } from '../../lib/supabase.server'
import { tidy } from '../../lib/visitRules.ts'

async function readChange(request: Request): Promise<BlockChange | undefined> {
    const { change, id, start: startInput, minutes, note: noteInput } = await readBody(request)
    if (id !== undefined && !isId(id)) return
    if (change === 'remove' && id !== undefined) return { change: 'remove', id }

    const start = readTime(startInput)
    const note = tidy(noteInput)
    if (change !== 'save' || !isBlockLength(minutes) || note.length > longestNote) return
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
    return supabase.rpc('save_block', {
        entry: change.id ?? null,
        saved_at: new Date().toISOString(),
        block_start: change.start,
        block_end: new Date(entryEnd(change)).toISOString(),
        block_note: change.note || null,
    })
}

async function saveChange(change: BlockChange): Promise<ChangeResult> {
    try {
        const { data } = await saving(change).abortSignal(databaseTimeout()).throwOnError()
        return data ?? {}
    } catch (error) {
        logError('A block could not be changed', error)
        return { problem: 'unavailable' }
    }
}

export const Route = createFileRoute('/api/panel/blocks')({
    server: {
        middleware: [panelOnly],
        handlers: {
            POST: async ({ request }) => answerChange(await readChange(request), saveChange),
        },
    },
})
