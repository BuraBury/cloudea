import handler from '@tanstack/react-start/server-entry'
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    panelVisitsPath,
    sessionPath,
    signInCodePath,
    signInPath,
    signOutPath,
} from '../../data/links.ts'
import { botCheckUrl } from '../../lib/turnstile.server'
import { answerBotCheck, humanToken } from '../../test/answerBotChecks.ts'
import { finishBackgroundWork } from '../../test/backgroundWork.ts'
import { silenceSupabase, startMonitor } from '../../test/fakeServer.ts'
import { query } from '../../test/localDatabase.ts'
import {
    browser,
    newAddress,
    newestCode,
    removeClients,
    requestCode,
    signedInBrowser,
    site,
    type Browser,
} from '../../test/serverBrowser.ts'

const wrongCodeFor = (code: string) => code.replace(/\d$/, (digit) => `${(Number(digit) + 1) % 10}`)

const access = '__Host-access'
const refresh = '__Host-refresh'

const answerOf = async (response: Response) => ({
    status: response.status,
    cacheControl: response.headers.get('cache-control'),
    body: await response.text(),
})

const signedInAs = async (client: Browser) => {
    const response = await client.get(sessionPath)
    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    const { email }: { email: string | null } = await response.json()
    return email
}

const refusal = (status: number, problem: string) => ({
    status,
    cacheControl: 'private, no-store',
    body: JSON.stringify({ problem }),
})

const withoutLastMinutes = (email: string, minutes: number) =>
    query(`
        update auth.users
        set confirmation_sent_at = confirmation_sent_at - interval '${minutes} minutes',
            recovery_sent_at = recovery_sent_at - interval '${minutes} minutes'
        where email = '${email}'`)

afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
})

afterAll(removeClients)

describe('signing in', () => {
    it('gives a new client an account and lets them come back to it', async () => {
        const { client, email } = await signedInBrowser()
        expect(await signedInAs(client)).toBe(email)

        await signedInBrowser(email.toUpperCase().replace('EXAMPLE.COM', 'example.com'))
        const accounts = await query(`select id from auth.users where lower(email) = '${email}'`)
        expect(accounts).toHaveLength(1)
    })

    it('answers the same for known and unknown addresses', async () => {
        const { email: known } = await signedInBrowser()
        const unknown = newAddress()
        const client = browser()
        const answersFor = async (email: string) => [
            await answerOf(await client.post(signInCodePath, { email, token: humanToken })),
            await answerOf(await client.post(signInCodePath, { email, token: humanToken })),
            await answerOf(await client.post(signInPath, { email, code: '12' })),
            await answerOf(
                await client.post(signInPath, {
                    email,
                    code: wrongCodeFor(await newestCode(email)),
                }),
            ),
        ]

        const answers = await answersFor(known)
        expect(answers).toEqual([
            { status: 204, cacheControl: 'private, no-store', body: '' },
            refusal(429, 'tooSoon'),
            refusal(400, 'wrongCode'),
            refusal(400, 'wrongCode'),
        ])
        expect(await answersFor(unknown)).toEqual(answers)
        expect(
            await answerOf(
                await client.post(signInPath, { email: newAddress(), code: '12345678' }),
            ),
        ).toEqual(refusal(400, 'wrongCode'))
    })

    it('refuses wrong, reused, expired and replaced codes and sends a new one', async () => {
        const { client, email, code } = await signedInBrowser()
        const tryCode = async (tried: string) =>
            answerOf(await client.post(signInPath, { email, code: tried }))
        expect(await tryCode(code)).toEqual(refusal(400, 'wrongCode'))

        const expired = await requestCode(client, email)
        expect(await tryCode(wrongCodeFor(expired))).toEqual(refusal(400, 'wrongCode'))
        await withoutLastMinutes(email, 11)
        expect(await tryCode(expired)).toEqual(refusal(400, 'wrongCode'))

        const replaced = await requestCode(client, email)
        await withoutLastMinutes(email, 2)
        const newest = await requestCode(client, email)
        expect(await tryCode(replaced)).toEqual(refusal(400, 'wrongCode'))
        expect((await tryCode(newest)).status).toBe(200)
    })

    it.each([{ email: 5 }, { email: 'klient' }, { email: `${'a'.repeat(250)}@example.com` }])(
        'refuses the wrong address %j',
        async (body) => {
            expect(await answerOf(await browser().post(signInCodePath, body))).toEqual(
                refusal(400, 'invalidEmail'),
            )
        },
    )
})

describe('the bot check', () => {
    beforeEach(() => {
        vi.spyOn(console, 'warn').mockImplementation(() => {})
        vi.spyOn(console, 'error').mockImplementation(() => {})
    })

    const askForCode = async (token?: unknown) =>
        answerOf(await browser().post(signInCodePath, { email: newAddress(), token }))

    it.each([undefined, 5, 'robot'])('sends no code with the token %j', async (token) => {
        const asked = vi.spyOn(globalThis, 'fetch')

        expect(await askForCode(token)).toEqual(refusal(403, 'notVerified'))
        expect(asked.mock.calls.filter(([url]) => url !== botCheckUrl)).toEqual([])
    })

    it('sends no code while Cloudflare does not answer', async () => {
        const asked = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'))

        expect(await askForCode(humanToken)).toEqual(refusal(403, 'notVerified'))
        expect(asked).toHaveBeenCalledOnce()
    })

    it('asks Cloudflare about the visitor with the secret key', async () => {
        vi.stubEnv('TURNSTILE_SECRET_KEY', 'secret')
        const asked = vi.spyOn(globalThis, 'fetch')
        const headers = { 'CF-Connecting-IP': '203.0.113.7' }
        await browser().post(signInCodePath, { email: newAddress(), token: 'robot' }, { headers })

        expect(JSON.parse(String(asked.mock.lastCall![1]!.body))).toEqual({
            secret: 'secret',
            response: 'robot',
            remoteip: '203.0.113.7',
        })
    })
})

describe('session', () => {
    it('is kept in cookies that scripts and other sites cannot use', async () => {
        const { response } = await signedInBrowser()
        const cookies = response.headers.getSetCookie().map((line) => line.split('; ').slice(1))

        expect(response.headers.get('cache-control')).toBe('private, no-store')
        expect(cookies).toHaveLength(2)
        const attributes = ['Path=/', 'HttpOnly', 'Secure', 'SameSite=Lax']
        for (const [index, maxAge] of [3600, 90 * 24 * 3600].entries()) {
            expect(cookies[index].toSorted()).toEqual(
                [...attributes, `Max-Age=${maxAge}`].toSorted(),
            )
        }
    })

    it('works on the local development server without https', async () => {
        const client = browser()
        const email = newAddress()
        const origin = 'http://localhost:5173'
        const code = await requestCode(client, email)
        const response = await client.post(signInPath, { email, code }, { origin })
        const cookies = response.headers.getSetCookie()

        expect([...client.cookies.keys()]).toEqual(['access', 'refresh'])
        for (const cookie of cookies) {
            expect(cookie).toContain('HttpOnly')
            expect(cookie).not.toContain('Secure')
        }
        expect(await (await client.get(sessionPath, { origin })).json()).toEqual({ email })
    })

    it('goes on after the access token has expired, also in requests at the same time', async () => {
        const { client, email } = await signedInBrowser()
        const oldRefresh = client.cookies.get(refresh)!
        client.cookies.delete(access)

        const visitors = [1, 2, 3].map(() => signedInAs(client))
        expect(await Promise.all(visitors)).toEqual([email, email, email])
        expect(client.cookies.get(refresh)).not.toBe(oldRefresh)
        expect(client.cookies.has(access)).toBe(true)

        client.cookies.delete(access)
        expect(await signedInAs(client)).toBe(email)
    })

    it('ends for good after signing out', async () => {
        const { client, email } = await signedInBrowser()
        const stolen = new Map(client.cookies)
        const elsewhere = await signedInBrowser(email)

        const response = await client.post(signOutPath)
        expect(response.status).toBe(204)
        expect(client.cookies.size).toBe(0)
        expect(await signedInAs(client)).toBeNull()

        const thief = browser()
        for (const [name, value] of stolen) thief.cookies.set(name, value)
        expect(await signedInAs(thief)).toBeNull()
        expect(thief.cookies.size).toBe(0)
        expect(await signedInAs(elsewhere.client)).toBe(email)
    })

    it('ends for good when the access token had already expired', async () => {
        const { client } = await signedInBrowser()
        const thief = browser()
        client.cookies.delete(access)
        await signedInAs(client)
        thief.cookies.set(refresh, client.cookies.get(refresh)!)
        client.cookies.delete(access)

        await client.post(signOutPath)
        expect(await signedInAs(thief)).toBeNull()
    })

    it('is not taken from forged cookies', async () => {
        const { client, email } = await signedInBrowser()
        const [header, payload, signature] = client.cookies.get(access)!.split('.')
        const claims = JSON.parse(Buffer.from(payload, 'base64url').toString())
        const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
        const otherPerson = encode({ ...claims, email: 'other@example.com' })

        for (const forged of [
            `${header}.${otherPerson}.${signature}`,
            `${encode({ alg: 'none' })}.${payload}.`,
            'nonsense',
        ]) {
            const forger = browser()
            forger.cookies.set(access, forged)
            expect(await signedInAs(forger)).toBeNull()
            forger.cookies.set(refresh, 'nonsense')
            expect(await signedInAs(forger)).toBeNull()
            expect(forger.cookies.size).toBe(0)
        }

        client.cookies.set(access, 'nonsense')
        expect(await signedInAs(client)).toBe(email)
    })

    it('ends when the account is deleted', async () => {
        const { client, email } = await signedInBrowser()
        await query(`delete from auth.users where email = '${email}'`)
        expect(await signedInAs(client)).toBeNull()
    })
})

describe('requests from other sites', () => {
    it('are refused', async () => {
        const { client, email } = await signedInBrowser()
        const origins: HeadersInit[] = [
            { 'Sec-Fetch-Site': 'cross-site' },
            { 'Sec-Fetch-Site': 'same-site' },
        ]
        for (const headers of origins) {
            const response = await client.post(signOutPath, {}, { headers })
            expect(response.status).toBe(403)
            expect(response.headers.getSetCookie()).toEqual([])
        }

        const oldBrowser = new Request(site + signOutPath, {
            method: 'POST',
            headers: { Origin: 'https://evil.test' },
        })
        expect((await handler.fetch(oldBrowser)).status).toBe(403)
        const unknownSender = new Request(site + signOutPath, { method: 'POST' })
        expect((await handler.fetch(unknownSender)).status).toBe(403)
        expect(await signedInAs(client)).toBe(email)
    })
})

describe('panel', () => {
    const openPanel = async (client: Browser) => answerOf(await client.get(panelVisitsPath))
    const refused = (status: number) => ({ status, cacheControl: 'private, no-store', body: '' })
    const allowed = { status: 200, cacheControl: 'private, no-store' }

    it('opens only for signed-in addresses on the list, checked on every request', async () => {
        const { client, email } = await signedInBrowser()
        const ordinary = await signedInBrowser()
        vi.stubEnv('PANEL_EMAILS', ` someone@example.com, ${email.toUpperCase()} ,`)

        expect(await openPanel(browser())).toEqual(refused(401))
        expect(await openPanel(ordinary.client)).toEqual(refused(403))
        expect(await openPanel(client)).toMatchObject(allowed)

        vi.stubEnv('PANEL_EMAILS', 'someone@example.com')
        expect(await openPanel(client)).toEqual(refused(403))
        vi.stubEnv('PANEL_EMAILS', undefined)
        expect(await openPanel(client)).toEqual(refused(403))
    })
})

describe('without a working Supabase', () => {
    beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => {}))

    const expectUnavailable = async (client: Browser) => {
        const before = new Map(client.cookies)
        const code = '12345678'
        const email = newAddress()
        for (const response of [
            await client.post(signInPath, { email, code }),
            await client.get(sessionPath),
            await client.get(panelVisitsPath),
        ]) {
            expect(await answerOf(response)).toEqual(refusal(503, 'unavailable'))
        }
        expect(client.cookies).toEqual(before)
    }

    it('keeps the client signed in and says that it failed', async () => {
        const { client, email } = await signedInBrowser()
        vi.stubEnv('SUPABASE_URL', 'http://127.0.0.1:1')
        await expectUnavailable(client)
        expect((await client.post(signInCodePath, { email, token: humanToken })).status).toBe(503)

        vi.unstubAllEnvs()
        expect(await signedInAs(client)).toBe(email)
    })

    it('tells the monitor that no code could be sent', async () => {
        const heard = await startMonitor()
        const request = { email: newAddress(), token: humanToken }
        await browser().post(signInCodePath, request)
        await finishBackgroundWork()
        expect(heard).toEqual([])

        vi.stubEnv('SUPABASE_URL', 'http://127.0.0.1:1')
        await browser().post(signInCodePath, request)
        await finishBackgroundWork()
        expect(heard).toEqual(['/check/fail'])
    })

    it('stops waiting for an answer that never comes', async () => {
        const { client } = await signedInBrowser()
        await silenceSupabase()
        client.cookies.delete(access)
        await expectUnavailable(client)
    })

    it.each([
        [401, { message: 'Invalid API key' }, 503, 'unavailable'],
        [
            429,
            { error_code: 'over_email_send_rate_limit', msg: 'email rate limit exceeded' },
            429,
            'tooMany',
        ],
    ])('translates the answer %i %j', async (status, body, ownStatus, problem) => {
        const supabase = vi.spyOn(globalThis, 'fetch')
        supabase.mockImplementation(async (input, init) =>
            input === botCheckUrl ? answerBotCheck(init) : Response.json(body, { status }),
        )
        const headers = { 'CF-Connecting-IP': '203.0.113.7' }
        const request = { email: newAddress(), token: humanToken }
        const response = await browser().post(signInCodePath, request, { headers })

        expect(await answerOf(response)).toEqual(refusal(ownStatus, problem))
        const sent = new Headers(supabase.mock.lastCall![1]!.headers)
        expect(sent.get('sb-forwarded-for')).toBe('203.0.113.7')
    })
})
