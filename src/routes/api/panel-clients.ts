import { createFileRoute } from '@tanstack/react-router'
import { answerEmpty, answerJson, readBody } from '../../lib/answers.server'
import { logError } from '../../lib/errors.server'
import { panelOnly } from '../../lib/panel.server'
import { searchableContact, type KnownClient } from '../../lib/panelRules.ts'
import { createSupabaseClient, databaseTimeout } from '../../lib/supabase.server'

async function findClients(contact: { phone?: string; email?: string }): Promise<KnownClient[]> {
    const { data } = await createSupabaseClient()
        .rpc('find_clients', {
            client_phone: contact.phone ?? null,
            client_email: contact.email ?? null,
        })
        .select('id, name, phone, email, hasConfirmedEmail:has_confirmed_email')
        .abortSignal(databaseTimeout())
        .throwOnError()
    return data
}

export const Route = createFileRoute('/api/panel/clients')({
    server: {
        middleware: [panelOnly],
        handlers: {
            POST: async ({ request }) => {
                const contact = searchableContact(await readBody(request))
                try {
                    const clients = contact ? await findClients(contact) : []
                    return answerJson({ clients })
                } catch (error) {
                    logError('The clients could not be searched', error)
                    return answerEmpty(503)
                }
            },
        },
    },
})
