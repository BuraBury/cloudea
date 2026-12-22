import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const run = promisify(execFile)

export async function query<Row>(sql: string): Promise<Row[]> {
    const { stdout } = await run('node_modules/.bin/supabase', [
        ...['db', 'query', '--agent', 'no', '--output-format', 'json'],
        sql,
    ])
    return JSON.parse(stdout)
}

export async function removeEntries(condition: string) {
    await query(`
        with removed as (
            delete from calendar_entries where ${condition} returning id
        )
        delete from clients
        where id in (select client_id from visits where entry_id in (select id from removed))
            and not exists (
                select from visits
                where visits.client_id = clients.id
                    and visits.entry_id not in (select id from removed)
            )
        returning id`)
}
