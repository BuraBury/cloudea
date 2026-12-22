import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.ts'

export const createSupabaseClient = () =>
    createClient<Database>(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
        },
    })

export type Supabase = ReturnType<typeof createSupabaseClient>

export const databaseTimeout = () => AbortSignal.timeout(3_000)
