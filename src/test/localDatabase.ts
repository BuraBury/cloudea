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
    const clients = await query<{ client_id: number }>(`
        select distinct client_id from visits
        where entry_id in (select id from calendar_entries where ${condition})`)
    await query(`delete from calendar_entries where ${condition} returning id`)
    if (clients.length === 0) return
    await query(`
        delete from clients
        where id in (${clients.map(({ client_id }) => client_id).join()})
            and not exists (select from visits where visits.client_id = clients.id)
        returning id`)
}
