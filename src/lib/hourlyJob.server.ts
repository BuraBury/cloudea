import { salonTimeZone } from './calendarRules.ts'
import { logError } from './errors.server'
import { tellMonitor } from './monitor.server'
import { removeUnusedPhotos } from './photos.server'
import { createSupabaseClient, databaseTimeout, type Supabase } from './supabase.server'
import { sendWaitingEmail } from './visitEmails.server'
import { clientsKeptFor, reminderTime, unansweredFor } from './visitRules.ts'

// The free plan stops a run that takes over 10 ms of CPU time, and most of it goes into emails.
const emailsPerRun = 2

async function findWork(supabase: Supabase) {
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
        return true
    } catch (error) {
        logError('Old client data could not be removed', error)
        return false
    }
}

async function doHourlyWork() {
    // One client for all, because creating it takes a good part of the CPU time.
    const supabase = createSupabaseClient()
    const areClientsRemoved = await removeOldClients(supabase)
    const { waiting, lost } = await findWork(supabase)
    // Started before the emails, which can use up the CPU time of a run.
    const photoRemoval = removeUnusedPhotos(supabase)
    for (const { id, kind } of lost) {
        console.error(`Email ${id} (${kind}) may not have arrived and is not sent again`)
    }
    let areEmailsSent = lost.length === 0
    for (const id of waiting) {
        const isSent = await sendWaitingEmail(supabase, id)
        areEmailsSent &&= isSent
    }
    return (await photoRemoval) && areClientsRemoved && areEmailsSent
}

export async function runHourlyJob() {
    let hasSucceeded = false
    try {
        hasSucceeded = await doHourlyWork()
    } catch (error) {
        logError('The hourly job failed', error)
    }
    await tellMonitor(hasSucceeded)
}
