import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import handler from '@tanstack/react-start/server-entry'
import { afterAll, afterEach, beforeEach, expect, it, onTestFinished, vi } from 'vitest'
import pkg from '../../../package.json' with { type: 'json' }

const available = { status: 200, body: { version: pkg.version, database: 'available' } }
const unavailable = { status: 503, body: { version: pkg.version, database: 'unavailable' } }

const getStatus = async () => {
    const response = await handler.fetch(new Request('http://localhost/api/status'))
    return { status: response.status, body: await response.json() }
}

const waitForNextCheck = () => vi.setSystemTime(Date.now() + 30_000)

beforeEach(() => {
    waitForNextCheck()
    vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
})

afterAll(() => vi.useRealTimers())

it('asks the database again only after 30 seconds', async () => {
    expect(await getStatus(), 'Start the local database with "npm run db:start"').toEqual(available)
    vi.stubEnv('SUPABASE_URL', 'http://127.0.0.1:1')
    expect(await getStatus()).toEqual(available)

    waitForNextCheck()
    expect(await getStatus()).toEqual(unavailable)
})

it('reports a missing address', async () => {
    vi.stubEnv('SUPABASE_URL', undefined)
    expect(await getStatus()).toEqual(unavailable)
})

it('stops waiting for a database that never answers', async () => {
    const silentServer = createServer(() => {})
    await new Promise<void>((resolve) => silentServer.listen(0, resolve))
    onTestFinished(() => void silentServer.close())
    const { port } = silentServer.address() as AddressInfo
    vi.stubEnv('SUPABASE_URL', `http://127.0.0.1:${port}`)

    expect(await getStatus()).toEqual(unavailable)
})
