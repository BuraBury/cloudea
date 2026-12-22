import { waitUntil } from 'cloudflare:workers'
import { sendEmail, type Email } from './email.server'
import { panelEmails } from './panel.server'
import { createSupabaseClient, databaseTimeout } from './supabase.server'
import {
    clientEmail,
    newRequestEmail,
    type ClientEmailKind,
    type EmailedVisit,
} from './visitEmails.ts'

type RecordedEmail = {
    id: number
    kind: ClientEmailKind | 'newRequest'
    visit: Omit<EmailedVisit, 'start' | 'status' | 'expiresAt'> & {
        entry: Pick<EmailedVisit, 'start' | 'status' | 'expiresAt'>
    }
}

const emails = () => createSupabaseClient().from('visit_emails')

const now = () => new Date().toISOString()

async function claimEmails(entry: number) {
    const { data } = await emails()
        .update({ claimed_at: now() })
        .eq('entry_id', entry)
        .is('claimed_at', null)
        .select(
            'id, kind, visit:visits(items, price, minutes, name, phone, email, message, language, declineMessage:decline_message, cancelMessage:cancel_message, entry:calendar_entries(start:starts_at, status, expiresAt:expires_at))',
        )
        .abortSignal(databaseTimeout())
        .overrideTypes<RecordedEmail[], { merge: false }>()
        .throwOnError()
    return data
}

function writeEmail({ kind, visit: { entry, ...details } }: RecordedEmail): Email | undefined {
    const visit = { ...details, ...entry }
    if (kind === 'newRequest') return { to: panelEmails(), ...newRequestEmail(visit) }
    if (visit.email) return { to: [visit.email], ...clientEmail(kind, visit) }
}

async function sendClaimed(recorded: RecordedEmail) {
    const email = writeEmail(recorded)
    const isDone = !email || (await sendEmail(email))
    await emails()
        .update(isDone ? { sent_at: now() } : { claimed_at: null })
        .eq('id', recorded.id)
        .abortSignal(databaseTimeout())
        .throwOnError()
}

async function sendWaiting(entry: number) {
    try {
        await Promise.all((await claimEmails(entry)).map(sendClaimed))
    } catch (error) {
        // The other parts of the error can repeat what the client wrote.
        const code = error instanceof Object && 'code' in error ? error.code : 'no code'
        console.error('The emails about a visit could not be processed', code)
    }
}

export const sendVisitEmails = (entry: number) => waitUntil(sendWaiting(entry))
