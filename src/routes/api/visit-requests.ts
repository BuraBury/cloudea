import { createFileRoute } from '@tanstack/react-router'
import { languageCodes } from '../../i18n/languages.ts'
import { privateHeaders, refuseBecauseOf } from '../../lib/auth.server'
import { isBookingOpenFor } from '../../lib/bookingAccess.server'
import { chosenItems, estimate, parseSelection } from '../../lib/bookingRules.ts'
import { bookableDays, isBookable } from '../../lib/calendarRules.ts'
import { readChangedDays } from '../../lib/changedDays.server'
import { arePhotoIds } from '../../lib/photoRules.ts'
import { readSession } from '../../lib/session.server'
import { createSupabaseClient, databaseTimeout } from '../../lib/supabase.server'
import { sendVisitEmails } from '../../lib/visitEmails.server'
import {
    findInvalidFields,
    holdUntil,
    isRequestKey,
    requestsNeedConfirmation,
    tidyDetails,
    upcomingLimit,
    visitProblemStatuses,
    type VisitAnswer,
    type VisitRequest,
} from '../../lib/visitRules.ts'

const answerWith = (answer: VisitAnswer) =>
    Response.json(answer, {
        status: answer.problem ? visitProblemStatuses[answer.problem] : 200,
        headers: privateHeaders,
    })

async function readRequest(request: Request) {
    const body = await request
        .json<{ [Key in keyof VisitRequest]?: unknown } | null>()
        .catch(() => null)
    const selection = parseSelection(body?.selection)
    const totals = selection && estimate(selection)
    const start = Date.parse(String(body?.start))
    const language = languageCodes.find((code) => code === body?.language)
    const photos = body?.photos ?? []
    if (!arePhotoIds(photos)) return
    if (!totals || !language || !isRequestKey(body?.key) || Number.isNaN(start)) return

    return {
        key: body.key,
        items: chosenItems(selection),
        ...totals,
        start,
        details: tidyDetails(Object(body.details)),
        photos,
        language,
    }
}

type CheckedRequest = NonNullable<Awaited<ReturnType<typeof readRequest>>>

type Client = { id: string; email?: string }

async function saveRequest(
    client: Client,
    request: CheckedRequest,
    now: number,
): Promise<VisitAnswer> {
    const { key, items, price, minutes, start, details, photos, language } = request
    const { data, error } = await createSupabaseClient()
        .rpc('request_visit', {
            account: client.id,
            key,
            sent_at: new Date(now).toISOString(),
            visit_start: new Date(start).toISOString(),
            visit_minutes: minutes,
            hold_until: requestsNeedConfirmation
                ? new Date(holdUntil(start, now)).toISOString()
                : null,
            upcoming_limit: upcomingLimit,
            chosen_items: items,
            total_price: price,
            client_name: details.name,
            client_phone: details.phone,
            client_email: client.email || null,
            client_message: details.message || null,
            client_language: language,
            chosen_photos: photos,
        })
        .abortSignal(databaseTimeout())

    if (!error) {
        const { entry, ...answer } = data
        if (entry) sendVisitEmails(entry)
        return answer
    }
    // The other parts of the error can repeat what the client wrote.
    console.error('The visit request could not be saved', error.code)
    return { problem: 'unavailable' }
}

async function isInOpeningHours({ start, minutes }: CheckedRequest, now: number) {
    const days = bookableDays(now)
    const changedDays = await readChangedDays(days.start, days.end)
    return isBookable({ start, minutes, now, changedDays })
}

async function handleRequest(client: Client, request: Request): Promise<VisitAnswer> {
    const now = Date.now()
    const checked = await readRequest(request)
    if (!checked) return { problem: 'invalidRequest' }

    const invalidFields = findInvalidFields(checked.details)
    if (invalidFields.length > 0) return { problem: 'invalidDetails', invalidFields }

    try {
        if (!(await isInOpeningHours(checked, now))) return { problem: 'timeTaken' }
    } catch (error) {
        console.error('The opening hours could not be read', Object(error).code)
        return { problem: 'unavailable' }
    }
    return saveRequest(client, checked, now)
}

export const Route = createFileRoute('/api/visit-requests')({
    server: {
        handlers: {
            POST: async ({ request }) => {
                try {
                    const session = await readSession()
                    if (!session) return answerWith({ problem: 'signedOut' })
                    const { user } = session
                    if (!isBookingOpenFor(user.email)) return answerWith({ problem: 'notOpen' })
                    return answerWith(await handleRequest(user, request))
                } catch (error) {
                    return refuseBecauseOf(error)
                }
            },
        },
    },
})
