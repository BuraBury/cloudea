import { createFileRoute } from '@tanstack/react-router'
import { privateHeaders } from '../../lib/auth.server'
import { panelOnly } from '../../lib/panel.server'
import {
    answerProblemStatuses,
    isVisitLength,
    type AnswerResult,
    type PanelAnswer,
    type PanelVisit,
} from '../../lib/panelRules.ts'
import { createSupabaseClient, databaseTimeout } from '../../lib/supabase.server'
import { sendVisitEmails } from '../../lib/visitEmails.server'
import { longest, tidy } from '../../lib/visitRules.ts'

type SavedEntry = Pick<PanelVisit, 'id' | 'status'> & {
    starts_at: string
    expires_at: string | null
    visits: Omit<PanelVisit, 'id' | 'status' | 'start' | 'expiresAt'>
}

async function readVisits(): Promise<PanelVisit[]> {
    const now = new Date().toISOString()
    const { data } = await createSupabaseClient()
        .from('calendar_entries')
        .select(
            'id, status, starts_at, expires_at, visits!inner(items, price, minutes, name, phone, message, language, inBooksy:in_booksy)',
        )
        .or(`status.eq.confirmed,and(status.eq.requested,expires_at.gt.${now})`)
        .gt('ends_at', now)
        .order('starts_at')
        .abortSignal(databaseTimeout())
        .overrideTypes<SavedEntry[], { merge: false }>()
        .throwOnError()

    return data.map(({ id, status, starts_at, expires_at, visits }) => ({
        id,
        status,
        start: starts_at,
        expiresAt: expires_at,
        ...visits,
    }))
}

async function readAnswer(request: Request): Promise<PanelAnswer | undefined> {
    const body = await request
        .json<{ id?: unknown; answer?: unknown; minutes?: unknown; message?: unknown } | null>()
        .catch(() => null)
    const id = body?.id
    if (typeof id !== 'number' || !Number.isSafeInteger(id)) return

    if (body?.answer === 'blockedInBooksy') return { id, answer: 'blockedInBooksy' }
    if (body?.answer === 'confirm' && isVisitLength(body.minutes)) {
        return { id, answer: 'confirm', minutes: body.minutes }
    }
    const message = tidy(body?.message)
    if (body?.answer === 'decline' && message.length <= longest.message) {
        return { id, answer: 'decline', message }
    }
}

function saving(answer: PanelAnswer) {
    const supabase = createSupabaseClient()
    const shared = { entry: answer.id, answered_at: new Date().toISOString() }
    switch (answer.answer) {
        case 'confirm':
            return supabase.rpc('confirm_request', { ...shared, visit_minutes: answer.minutes })
        case 'decline':
            return supabase.rpc('decline_request', {
                ...shared,
                message_to_client: answer.message || null,
            })
        case 'blockedInBooksy':
            return supabase.from('visits').update({ in_booksy: true }).eq('entry_id', answer.id)
    }
}

async function saveAnswer(answer: PanelAnswer): Promise<AnswerResult> {
    const { data, error } = await saving(answer).abortSignal(databaseTimeout())

    if (!error) {
        const result: AnswerResult = data ?? {}
        if (!result.problem && answer.answer !== 'blockedInBooksy') sendVisitEmails(answer.id)
        return result
    }
    // The other parts of the error can repeat the message to the client.
    console.error('An answer from the panel could not be saved', error.code)
    return { problem: 'unavailable' }
}

export const Route = createFileRoute('/api/panel/visits')({
    server: {
        middleware: [panelOnly],
        handlers: {
            GET: async () => {
                try {
                    return Response.json(
                        { visits: await readVisits() },
                        { headers: privateHeaders },
                    )
                } catch (error) {
                    console.error('The visits could not be read', error)
                    return new Response(null, { status: 503, headers: privateHeaders })
                }
            },
            POST: async ({ request }) => {
                const answer = await readAnswer(request)
                const result: AnswerResult = answer
                    ? await saveAnswer(answer)
                    : { problem: 'invalidAnswer' }
                return Response.json(result, {
                    status: result.problem ? answerProblemStatuses[result.problem] : 200,
                    headers: privateHeaders,
                })
            },
        },
    },
})
