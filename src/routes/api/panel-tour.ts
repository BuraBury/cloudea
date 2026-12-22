import { createFileRoute } from '@tanstack/react-router'
import { privateHeaders, rememberTourSeen } from '../../lib/auth.server'
import { panelOnly } from '../../lib/panel.server'

export const Route = createFileRoute('/api/panel/tour')({
    server: {
        middleware: [panelOnly],
        handlers: {
            POST: async ({ context }) => {
                try {
                    await rememberTourSeen(context.user.id)
                    return new Response(null, { status: 204, headers: privateHeaders })
                } catch (error) {
                    console.error('The seen tour could not be saved', Object(error).code)
                    return new Response(null, { status: 503, headers: privateHeaders })
                }
            },
        },
    },
})
