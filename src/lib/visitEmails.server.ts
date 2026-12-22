import { waitUntil } from 'cloudflare:workers'
import { minutesBetween } from './calendarRules.ts'
import { sendEmail, type Delivery, type Email } from './email.server'
import { panelEmails } from './panel.server'
import { createSupabaseClient, databaseTimeout, errorCause, type Supabase } from './supabase.server'
import {
    clientEmail,
    salonEmail,
    type ClientEmailKind,
    type EmailedVisit,
    type SalonEmailKind,
} from './visitEmails.ts'

type EntryDetails = Pick<EmailedVisit, 'start' | 'status' | 'expiresAt'>

type ClientDetails = Pick<EmailedVisit, 'name' | 'phone' | 'email'>

type RecordedEmail = {
    id: number
    kind: ClientEmailKind | SalonEmailKind
    attempts: number
    visit: Omit<EmailedVisit, keyof EntryDetails | keyof ClientDetails | 'minutes'> & {
        entry: EntryDetails & { end: string }
        client: ClientDetails
    }
}

// Hourly attempts for a day outlast a Gmail account that is blocked for reaching its daily limit.
const mostAttempts = 24

const now = () => new Date().toISOString()

type Which = { only_entry: number } | { only_email: number }

async function claimEmails(supabase: Supabase, which: Which): Promise<RecordedEmail[]> {
    const { data } = await supabase
        .rpc('claim_visit_emails', { seen_at: now(), ...which })
        .select(
            'id, kind, attempts, visit:visits(items, price, message, language, declineMessage:decline_message, cancelMessage:cancel_message, client:clients(name, phone, email), entry:calendar_entries(start:starts_at, end:ends_at, status, expiresAt:expires_at))',
        )
        .abortSignal(databaseTimeout())
        .overrideTypes<any, { merge: false }>()
        .throwOnError()
    return data
}

function writeEmail({ kind, visit: saved }: RecordedEmail): Email | undefined {
    const { client, entry, ...details } = saved
    const { end, ...times } = entry
    const visit = { ...details, ...client, ...times, minutes: minutesBetween(entry.start, end) }
    if (kind === 'newRequest' || kind === 'unanswered') {
        return { to: panelEmails(), ...salonEmail(kind, visit) }
    }
    if (visit.email) return { to: [visit.email], ...clientEmail(kind, visit) }
}

function resultOf(delivery: Delivery, isLastAttempt: boolean) {
    switch (delivery) {
        case 'sent':
            return { sent_at: now() }
        case 'unknown':
            return { gave_up_at: now() }
        case 'failed':
            return { claimed_at: null, ...(isLastAttempt && { gave_up_at: now() }) }
    }
}

function logProblem({ id, kind, attempts }: RecordedEmail, delivery: Delivery) {
    if (delivery === 'unknown') {
        console.error(`Email ${id} (${kind}) may not have arrived and is not sent again`)
    }
    if (delivery === 'failed') {
        console.error(`Email ${id} (${kind}) failed, attempt ${attempts} of ${mostAttempts}`)
    }
}

const logError = (error: unknown) =>
    console.error('The emails about a visit could not be processed', errorCause(error))

async function sendClaimed(supabase: Supabase, recorded: RecordedEmail) {
    try {
        const email = writeEmail(recorded)
        const delivery = email ? await sendEmail(email) : 'sent'
        logProblem(recorded, delivery)
        await supabase
            .from('visit_emails')
            .update(resultOf(delivery, recorded.attempts >= mostAttempts))
            .eq('id', recorded.id)
            .abortSignal(databaseTimeout())
            .throwOnError()
    } catch (error) {
        logError(error)
    }
}

async function sendWaiting(supabase: Supabase, which: Which) {
    try {
        await Promise.all(
            (await claimEmails(supabase, which)).map((email) => sendClaimed(supabase, email)),
        )
    } catch (error) {
        logError(error)
    }
}

export const sendVisitEmails = (entry: number) =>
    waitUntil(sendWaiting(createSupabaseClient(), { only_entry: entry }))

export const sendWaitingEmail = (supabase: Supabase, id: number) =>
    sendWaiting(supabase, { only_email: id })
