import { createFileRoute } from '@tanstack/react-router'
import { waitUntil } from 'cloudflare:workers'
import { readBody } from '../../lib/answers.server'
import { logError } from '../../lib/errors.server'
import { panelOnly } from '../../lib/panel.server'
import type { ChangeResult } from '../../lib/panelCalendar.ts'
import { answerChange } from '../../lib/panelChanges.server'
import { isId } from '../../lib/panelRules.ts'
import { removeForgottenPhotos } from '../../lib/photos.server'
import { createSupabaseClient, databaseTimeout } from '../../lib/supabase.server'

async function removeClient(id: number): Promise<ChangeResult> {
    try {
        const { data } = await createSupabaseClient()
            .rpc('remove_client', { client: id, removed_at: new Date().toISOString() })
            .abortSignal(databaseTimeout())
            .throwOnError()
        waitUntil(removeForgottenPhotos())
        return data
    } catch (error) {
        logError('The data of a client could not be removed', error)
        return { problem: 'unavailable' }
    }
}

export const Route = createFileRoute('/api/panel/client-removals')({
    server: {
        middleware: [panelOnly],
        handlers: {
            POST: async ({ request }) => {
                const { id } = await readBody(request)
                return answerChange(isId(id) ? id : undefined, removeClient)
            },
        },
    },
})
