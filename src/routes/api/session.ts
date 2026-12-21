import { createFileRoute } from '@tanstack/react-router'
import { privateHeaders, refuseBecauseOf } from '../../lib/auth.server'
import { readSession } from '../../lib/session.server'

export const Route = createFileRoute('/api/session')({
    server: {
        handlers: {
            GET: async () => {
                try {
                    const session = await readSession()
                    return Response.json(
                        { email: session?.user.email ?? null },
                        { headers: privateHeaders },
                    )
                } catch (error) {
                    return refuseBecauseOf(error)
                }
            },
        },
    },
})
