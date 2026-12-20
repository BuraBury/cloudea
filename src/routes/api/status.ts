import { createFileRoute } from '@tanstack/react-router'
import { createSupabaseClient } from '../../lib/supabase.server'

const databaseTimeoutMs = 3_000

const databaseAnswers = async () => {
    try {
        await createSupabaseClient()
            .rpc('ping')
            .abortSignal(AbortSignal.timeout(databaseTimeoutMs))
            .throwOnError()
        return true
    } catch (error) {
        console.error('The database did not answer', error)
        return false
    }
}

export const Route = createFileRoute('/api/status')({
    server: {
        handlers: {
            GET: async () => {
                const available = await databaseAnswers()
                return Response.json(
                    {
                        version: import.meta.env.VITE_VERSION,
                        database: available ? 'available' : 'unavailable',
                    },
                    { status: available ? 200 : 503 },
                )
            },
        },
    },
})
