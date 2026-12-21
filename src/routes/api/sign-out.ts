import { createFileRoute } from '@tanstack/react-router'
import { privateHeaders } from '../../lib/auth.server'
import { signOut } from '../../lib/session.server'

export const Route = createFileRoute('/api/sign-out')({
    server: {
        handlers: {
            POST: async () => {
                await signOut()
                return new Response(null, { status: 204, headers: privateHeaders })
            },
        },
    },
})
