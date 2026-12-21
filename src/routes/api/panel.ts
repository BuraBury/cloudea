import { createFileRoute } from '@tanstack/react-router'
import { privateHeaders } from '../../lib/auth.server'
import { panelOnly } from '../../lib/panel.server'

export const Route = createFileRoute('/api/panel')({
    server: {
        middleware: [panelOnly],
        handlers: {
            GET: () => new Response(null, { status: 204, headers: privateHeaders }),
        },
    },
})
