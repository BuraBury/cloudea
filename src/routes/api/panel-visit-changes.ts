import { createFileRoute } from '@tanstack/react-router'
import { languageCodes } from '../../i18n/languages.ts'
import { chosenItems, estimate, parseSelection } from '../../lib/bookingRules.ts'
import { panelOnly } from '../../lib/panel.server'
import type { ChangeResult } from '../../lib/panelCalendar.ts'
import { answerChange } from '../../lib/panelChanges.server'
import { findInvalidClientFields, isId, isVisitLength, tidyClient } from '../../lib/panelRules.ts'
import { createSupabaseClient, databaseTimeout } from '../../lib/supabase.server'
import { sendVisitEmails } from '../../lib/visitEmails.server'
import { longest, tidy } from '../../lib/visitRules.ts'

type Body = {
    [
        Key in
            | 'change'
            | 'id'
            | 'start'
            | 'minutes'
            | 'selection'
            | 'clientId'
            | 'client'
            | 'message'
    ]?: unknown
}

function readStart(input: unknown) {
    const start = Date.parse(String(input))
    return start > Date.now() ? new Date(start).toISOString() : undefined
}

function readNewVisit(body: Body) {
    const { start: startInput, minutes, selection: selectionInput, clientId, client } = body
    const start = readStart(startInput)
    const selection = parseSelection(selectionInput)
    const totals = selection && estimate(selection)
    const { language: languageInput, ...details } = Object(client)
    const language = languageCodes.find((code) => code === languageInput)
    const tidied = tidyClient(details)
    if (!start || !totals || !language || !isVisitLength(minutes)) return
    if (clientId !== undefined && !isId(clientId)) return
    if (findInvalidClientFields(tidied).length > 0) return

    return {
        change: 'add' as const,
        start,
        minutes,
        items: chosenItems(selection),
        price: totals.price,
        clientId,
        client: { ...tidied, language },
    }
}

async function readChange(request: Request) {
    const body = (await request.json<Body | null>().catch(() => null)) ?? {}
    if (body.change === 'add') return readNewVisit(body)

    const { change, id } = body
    if (!isId(id)) return
    const start = readStart(body.start)
    if (change === 'move' && start) return { change, id, start } as const
    const message = tidy(body.message)
    if (change === 'cancel' && message.length <= longest.message) {
        return { change, id, message } as const
    }
}

type CheckedChange = NonNullable<Awaited<ReturnType<typeof readChange>>>

function saving(change: CheckedChange) {
    const supabase = createSupabaseClient()
    const now = new Date().toISOString()
    switch (change.change) {
        case 'add':
            return supabase.rpc('add_visit', {
                added_at: now,
                visit_start: change.start,
                visit_minutes: change.minutes,
                chosen_items: change.items,
                total_price: change.price,
                known_client: change.clientId ?? null,
                client_name: change.client.name,
                client_phone: change.client.phone,
                client_email: change.client.email || null,
                client_language: change.client.language,
            })
        case 'move':
            return supabase.rpc('move_visit', {
                entry: change.id,
                moved_at: now,
                new_start: change.start,
            })
        case 'cancel':
            return supabase.rpc('cancel_visit', {
                entry: change.id,
                cancelled_at: now,
                message_to_client: change.message || null,
            })
    }
}

async function saveChange(change: CheckedChange): Promise<ChangeResult> {
    const { data, error } = await saving(change).abortSignal(databaseTimeout())
    if (error) {
        // The other parts of the error can repeat the client's details.
        console.error('A visit could not be changed', error.code)
        return { problem: 'unavailable' }
    }
    const { entry, ...result } = data
    if (!result.problem) sendVisitEmails(change.change === 'add' ? entry : change.id)
    return result
}

export const Route = createFileRoute('/api/panel/visit-changes')({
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
