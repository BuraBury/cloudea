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
