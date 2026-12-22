import type { Database as GeneratedDatabase } from './database.types.ts'
import type { ChangeResult } from './panelCalendar.ts'
import type { AnswerResult } from './panelRules.ts'
import type { VisitAnswer } from './visitRules.ts'

type Schema = GeneratedDatabase['public']
type Functions = Schema['Functions']

type JsonResults = {
    add_visit: ChangeResult & { entry?: number }
    cancel_visit: ChangeResult
    confirm_request: AnswerResult
    decline_request: AnswerResult
    move_visit: ChangeResult
    remove_client: ChangeResult
    request_visit: VisitAnswer & { entry?: number }
    save_block: ChangeResult
    start_hourly_job: { waiting: number[]; lost: { id: number; kind: string }[] }
}

type Nullable<Args> = { [Name in keyof Args]: Args[Name] | null }

// The generated types don't tell which arguments can be null and what a JSON result holds.
export type Database = {
    public: Omit<Schema, 'Functions'> & {
        Functions: {
            [Name in keyof Functions]: Omit<Functions[Name], 'Args' | 'Returns'> & {
                Args: Nullable<Functions[Name]['Args']>
                Returns: Name extends keyof JsonResults
                    ? JsonResults[Name]
                    : Functions[Name]['Returns']
            }
        }
    }
}
