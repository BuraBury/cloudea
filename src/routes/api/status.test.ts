import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import handler from '@tanstack/react-start/server-entry'
import { afterAll, afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import pkg from '../../../package.json' with { type: 'json' }

const available = { status: 200, body: { version: pkg.version, database: 'available' } }
const unavailable = { status: 503, body: { version: pkg.version, database: 'unavailable' } }

const getStatus = async () => {
    const response = await handler.fetch(new Request('http://localhost/api/status'))
    return { status: response.status, body: await response.json() }
}

const waitForNextCheck = () => vi.setSystemTime(Date.now() + 30_000)

beforeEach(waitForNextCheck)

afterAll(() => vi.useRealTimers())

it('says that the database answers', async () => {
    expect(await getStatus(), 'Start the local database with "npm run db:start"').toEqual(available)
})

it('asks the database again only after 30 seconds', async () => {
    await getStatus()
    vi.stubEnv('SUPABASE_URL', 'http://127.0.0.1:1')
    vi.spyOn(console, 'error').mockImplementation(() => {})
    onTestFinished(() => {
        vi.restoreAllMocks()
        vi.unstubAllEnvs()
    })

    expect(await getStatus()).toEqual(available)
    waitForNextCheck()
    expect(await getStatus()).toEqual(unavailable)
})

describe('without a working database', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        vi.stubEnv('SUPABASE_SECRET_KEY', 'sb_secret_test')
    })

    afterEach(() => {
        vi.restoreAllMocks()
        vi.unstubAllEnvs()
    })

    it('reports a missing address', async () => {
        vi.stubEnv('SUPABASE_URL', undefined)
        expect(await getStatus()).toEqual(unavailable)
    })

    it('reports a refused connection', async () => {
        vi.stubEnv('SUPABASE_URL', 'http://127.0.0.1:1')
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
})
