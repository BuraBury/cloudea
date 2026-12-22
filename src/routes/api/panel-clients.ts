import { createFileRoute } from '@tanstack/react-router'
import { privateHeaders } from '../../lib/auth.server'
import { panelOnly } from '../../lib/panel.server'
import { searchableContact, type KnownClient } from '../../lib/panelRules.ts'
import { createSupabaseClient, databaseTimeout } from '../../lib/supabase.server'

async function findClients(contact: { phone?: string; email?: string }) {
    const { data } = await createSupabaseClient()
        .rpc('find_clients', {
            client_phone: contact.phone ?? null,
            client_email: contact.email ?? null,
        })
        .select('id, name, phone, email, hasConfirmedEmail:has_confirmed_email')
        .abortSignal(databaseTimeout())
        .overrideTypes<KnownClient[], { merge: false }>()
        .throwOnError()
    return data
}

export const Route = createFileRoute('/api/panel/clients')({
    server: {
        middleware: [panelOnly],
        handlers: {
            POST: async ({ request }) => {
                const contact = searchableContact(Object(await request.json().catch(() => null)))
                try {
                    const clients = contact ? await findClients(contact) : []
                    return Response.json({ clients }, { headers: privateHeaders })
                } catch (error) {
                    // The other parts of the error can repeat the client's details.
                    console.error('The clients could not be searched', Object(error).code)
                    return new Response(null, { status: 503, headers: privateHeaders })
                }
            },
        },
    },
})
