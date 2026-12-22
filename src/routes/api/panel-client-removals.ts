import { createFileRoute } from '@tanstack/react-router'
import { waitUntil } from 'cloudflare:workers'
import { panelOnly } from '../../lib/panel.server'
import type { ChangeResult } from '../../lib/panelCalendar.ts'
import { answerChange } from '../../lib/panelChanges.server'
import { isId } from '../../lib/panelRules.ts'
import { removeForgottenPhotos } from '../../lib/photos.server'
import { createSupabaseClient, databaseTimeout } from '../../lib/supabase.server'

async function removeClient(id: number): Promise<ChangeResult> {
    const { data, error } = await createSupabaseClient()
        .rpc('remove_client', { client: id, removed_at: new Date().toISOString() })
        .abortSignal(databaseTimeout())
    if (!error) {
        waitUntil(removeForgottenPhotos())
        return data
    }
    console.error('The data of a client could not be removed', error.code)
    return { problem: 'unavailable' }
}

export const Route = createFileRoute('/api/panel/client-removals')({
    server: {
        middleware: [panelOnly],
        handlers: {
            POST: async ({ request }) => {
                const { id } = Object(await request.json().catch(() => null))
                return answerChange(
                    isId(id) ? await removeClient(id) : { problem: 'invalidChange' },
                )
            },
        },
    },
})
