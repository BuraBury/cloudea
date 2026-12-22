import { dayMs, hourMs } from './calendarRules.ts'
import { logError } from './errors.server'
import type { PhotoLink } from './photoRules.ts'
import { createSupabaseClient, databaseTimeout, type Supabase } from './supabase.server'

const bucket = 'visit-photos'

// Leaves room for retries and still limits what one client can store without sending a request.
const mostUnsent = 30

const unsentKeptMs = dayMs

// Supabase accepts uploads through a link for 2 hours, also again once the file is removed.
const uploadsEndAfterMs = 3 * hourMs

const mostRemovedAtOnce = 100
const linkSeconds = 60

export async function createUploadLinks(account: string, count: number) {
    const supabase = createSupabaseClient()
    const links = await Promise.all(
        Array.from({ length: count }, async (): Promise<PhotoLink> => {
            const id = crypto.randomUUID()
            const { data, error } = await supabase.storage.from(bucket).createSignedUploadUrl(id)
            if (error) throw error
            return { id, uploadUrl: data.signedUrl }
        }),
    )
    const { data: areAdded } = await supabase
        .rpc('add_photos', {
            account,
            photos: links.map(({ id }) => id),
            requested_at: new Date().toISOString(),
            most_unsent: mostUnsent,
        })
        .abortSignal(databaseTimeout())
        .throwOnError()
    return areAdded ? links : undefined
}

export async function findPhoto(id: string, account?: string) {
    const photos = createSupabaseClient().from('visit_photos').select('id').eq('id', id)
    const { data } = await (account ? photos.eq('account_id', account) : photos)
        .abortSignal(databaseTimeout())
        .maybeSingle()
        .throwOnError()
    return data !== null
}

export async function createPhotoLink(id: string) {
    const { data, error } = await createSupabaseClient()
        .storage.from(bucket)
        .createSignedUrl(id, linkSeconds)
    if (error) throw error
    return data.signedUrl
}

const timeBefore = (ms: number) => new Date(Date.now() - ms).toISOString()

async function removeUnused(supabase: Supabase, unsentSince?: string) {
    try {
        const { data: ids } = await supabase
            .rpc('take_unused_photos', { most: mostRemovedAtOnce, unsent_since: unsentSince })
            .abortSignal(databaseTimeout())
            .throwOnError()
        if (ids.length === 0) return true

        const { error } = await supabase.storage.from(bucket).remove(ids)
        if (error) throw error
        await supabase
            .from('visit_photos')
            .delete()
            .in('id', ids)
            .lte('added_at', timeBefore(uploadsEndAfterMs))
            .abortSignal(databaseTimeout())
            .throwOnError()
        return true
    } catch (error) {
        logError('Unused photos could not be removed', error)
        return false
    }
}

export const removeForgottenPhotos = () => removeUnused(createSupabaseClient())

export const removeUnusedPhotos = (supabase: Supabase) =>
    removeUnused(supabase, timeBefore(unsentKeptMs))
