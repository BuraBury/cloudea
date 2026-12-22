import { salonTimeZone } from './calendarRules.ts'
import { removeUnusedPhotos } from './photos.server'
import { createSupabaseClient, databaseTimeout, errorCause, type Supabase } from './supabase.server'
import { sendWaitingEmail } from './visitEmails.server'
import { clientsKeptFor, reminderTime, unansweredFor } from './visitRules.ts'

type Work = { waiting: number[]; lost: { id: number; kind: string }[] }

// The free plan stops a run that takes over 10 ms of CPU time, and most of it goes into emails.
const emailsPerRun = 2

async function findWork(supabase: Supabase): Promise<Work> {
    const { data } = await supabase
        .rpc('start_hourly_job', {
            seen_at: new Date().toISOString(),
            unanswered_for: unansweredFor,
            salon_zone: salonTimeZone,
            remind_at: reminderTime,
            most_emails: emailsPerRun,
        })
        .abortSignal(databaseTimeout())
        .throwOnError()
    return data
}

async function removeOldClients(supabase: Supabase) {
    try {
        await supabase
            .rpc('remove_old_clients', {
                seen_at: new Date().toISOString(),
                kept_for: clientsKeptFor,
            })
            .abortSignal(databaseTimeout())
            .throwOnError()
    } catch (error) {
        console.error('Old client data could not be removed', errorCause(error))
    }
}

export async function runHourlyJob() {
    try {
        // One client for all, because creating it takes a good part of the CPU time.
        const supabase = createSupabaseClient()
        await removeOldClients(supabase)
        const { waiting, lost } = await findWork(supabase)
        // Started before the emails, which can use up the CPU time of a run.
        const photoRemoval = removeUnusedPhotos(supabase)
        for (const { id, kind } of lost) {
            console.error(`Email ${id} (${kind}) may not have arrived and is not sent again`)
        }
        for (const id of waiting) await sendWaitingEmail(supabase, id)
        await photoRemoval
    } catch (error) {
        console.error('The hourly job failed', errorCause(error))
    }
}
