import { createClient } from '@supabase/supabase-js'

export const createSupabaseClient = () =>
    createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
        },
    })

export type Supabase = ReturnType<typeof createSupabaseClient>

export const databaseTimeout = () => AbortSignal.timeout(3_000)

// The other parts of an error can repeat what a client wrote.
export function errorCause(error: unknown): string {
    const { code, name } = Object(error)
    return code || name
}
