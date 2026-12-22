import { Pool, types, type QueryResultRow } from 'pg'

// Postgres sends bigint as text, because it can hold more than a number can.
types.setTypeParser(types.builtins.INT8, Number)

const pool = new Pool({
    connectionString: 'postgresql://postgres:postgres@127.0.0.1:54322/postgres',
    allowExitOnIdle: true,
})

export const query = async <Row extends QueryResultRow>(sql: string) =>
    (await pool.query<Row>(sql)).rows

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
            )`)
}
