import { createFileRoute } from '@tanstack/react-router'
import { logError } from '../../lib/errors.server'
import { createSupabaseClient, databaseTimeout } from '../../lib/supabase.server'

const databaseAnswers = async () => {
    try {
        await createSupabaseClient().rpc('ping').abortSignal(databaseTimeout()).throwOnError()
        return true
    } catch (error) {
        logError('The database did not answer', error)
        return false
    }
}

const answerKeptMs = 30_000
let lastAnswer: { at: number; available: boolean } | undefined

const recentDatabaseAnswer = async () => {
    if (lastAnswer && Date.now() - lastAnswer.at < answerKeptMs) return lastAnswer.available
    const available = await databaseAnswers()
    lastAnswer = { at: Date.now(), available }
    return available
}

export const Route = createFileRoute('/api/status')({
    server: {
        handlers: {
            GET: async () => {
                const available = await recentDatabaseAnswer()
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
