import { dateOf, type ChangedDay } from './calendarRules.ts'
import { createSupabaseClient, databaseTimeout } from './supabase.server'

type SavedDay = { day: string; opens: number | null; closes: number | null }

export async function readChangedDays(from: number, to?: number): Promise<ChangedDay[]> {
    const days = createSupabaseClient()
        .from('changed_days')
        .select('day, opens, closes')
        .gte('day', dateOf(from))
        .order('day')
    const { data } = await (to === undefined ? days : days.lte('day', dateOf(to)))
        .abortSignal(databaseTimeout())
        .overrideTypes<SavedDay[], { merge: false }>()
        .throwOnError()

    return data.map(({ day, opens, closes }) => ({
        day: Date.parse(day),
        hours: opens === null || closes === null ? null : { opens, closes },
    }))
}
