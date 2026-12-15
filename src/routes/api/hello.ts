import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/hello')({
    server: {
        handlers: {
            GET: () =>
                Response.json({
                    message: 'Hello from the Worker',
                    version: import.meta.env.VITE_VERSION,
                }),
        },
    },
})
