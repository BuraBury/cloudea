import { randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import handler from '@tanstack/react-start/server-entry'
import { afterAll, afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import {
    panelAccessPath,
    sessionPath,
    signInCodePath,
    signInPath,
    signOutPath,
} from '../../data/links.ts'
import { query } from '../../test/localDatabase.ts'

const mailCatcher = 'http://127.0.0.1:54324/api/v1'
const site = 'https://cloudea.test'
const testRun = randomUUID().slice(0, 8)
const sameOrigin = { 'Sec-Fetch-Site': 'same-origin' }

const newAddress = () => `client-${testRun}-${randomUUID().slice(0, 8)}@example.com`

type Mail = { ID: string }

const askMailCatcher = async <T>(path: string): Promise<T> =>
    (await fetch(`${mailCatcher}${path}`)).json()

const searchFor = (address: string) => `/search?query=${encodeURIComponent(`to:"${address}"`)}`

const mailsTo = async (address: string) =>
    (await askMailCatcher<{ messages: Mail[] }>(searchFor(address))).messages

async function newestMail(address: string) {
    const [{ ID }] = await mailsTo(address)
    return askMailCatcher<{ Subject: string; Text: string; HTML: string }>(`/message/${ID}`)
}

const newestCode = async (address: string) =>
    (await newestMail(address)).Text.match(/\b\d{8}\b/)![0]

const wrongCodeFor = (code: string) => code.replace(/\d$/, (digit) => `${(Number(digit) + 1) % 10}`)

type Options = { headers?: HeadersInit; origin?: string }

function browser() {
    const cookies = new Map<string, string>()

    const send = async (path: string, init: RequestInit, { headers, origin = site }: Options) => {
        const cookie = [...cookies].map((pair) => pair.join('=')).join('; ')
        const response = await handler.fetch(
            new Request(origin + path, { ...init, headers: { ...sameOrigin, cookie, ...headers } }),
        )
        for (const line of response.headers.getSetCookie()) {
            const [, name, value] = line.match(/^([^=]+)=([^;]*)/)!
            if (/max-age=0/i.test(line)) cookies.delete(name)
            else cookies.set(name, value)
        }
        return response
    }

    return {
        cookies,
        get: (path: string, options: Options = {}) => send(path, {}, options),
        post: (path: string, body?: object, options: Options = {}) =>
            send(path, { method: 'POST', body: JSON.stringify(body) }, options),
    }
}

type Browser = ReturnType<typeof browser>

const access = '__Host-access'
const refresh = '__Host-refresh'

async function requestCode(client: Browser, email: string) {
    const response = await client.post(signInCodePath, { email })
    expect(response.status, 'Start the local database with "npm run db:start"').toBe(204)
    return newestCode(email)
}

async function signedInBrowser(email = newAddress()) {
    const client = browser()
    const code = await requestCode(client, email)
    const response = await client.post(signInPath, { email, code })
    expect(response.status).toBe(200)
    return { client, email, code, response }
}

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
        where email = '${email}'
        returning id`)

afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
})

afterAll(async () => {
    await query(`delete from auth.users where email like 'client-${testRun}-%' returning id`)
    await fetch(mailCatcher + searchFor(`client-${testRun}`), {
        method: 'DELETE',
    })
})

describe('signing in', () => {
    it('gives a new client an account and lets them come back to it', async () => {
        const { client, email } = await signedInBrowser()
        expect(await signedInAs(client)).toBe(email)

        await signedInBrowser(email.toUpperCase().replace('EXAMPLE.COM', 'example.com'))
        const accounts = await query(`select id from auth.users where lower(email) = '${email}'`)
        expect(accounts).toHaveLength(1)
    })

    it('emails a code in both languages, Polish first and without a link', async () => {
        const email = newAddress()
        const code = await requestCode(browser(), email)
        const { Subject, Text, HTML } = await newestMail(email)

        expect(Subject).toMatch(/Twój kod potwierdzający.*Dein Bestätigungscode/)
        expect(Text.split(code)).toHaveLength(3)
        expect(Text).toMatch(/ważny 10 minut[^]*10 Minuten gültig/)
        expect(HTML).not.toMatch(/href|http/)
    })

    it('accepts a code with spaces', async () => {
        const client = browser()
        const email = newAddress()
        const code = await requestCode(client, email)
        const spaced = ` ${code.slice(0, 4)} ${code.slice(4)} `
        expect((await client.post(signInPath, { email, code: spaced })).status).toBe(200)
    })

    it('answers the same for known and unknown addresses', async () => {
        const { email: known } = await signedInBrowser()
        const unknown = newAddress()
        const client = browser()
        const answersFor = async (email: string) => [
            await answerOf(await client.post(signInCodePath, { email })),
            await answerOf(await client.post(signInCodePath, { email })),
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

    it.each([{}, { email: 5 }, { email: 'klient' }, { email: `${'a'.repeat(250)}@example.com` }])(
        'refuses the wrong address %j',
        async (body) => {
            expect(await answerOf(await browser().post(signInCodePath, body))).toEqual(
                refusal(400, 'invalidEmail'),
            )
        },
    )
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
        await query(`delete from auth.users where email = '${email}' returning id`)
        expect(await signedInAs(client)).toBeNull()
    })
})

describe('requests from other sites', () => {
    it.each([signInCodePath, signInPath, signOutPath])('are refused at %s', async (path) => {
        const { client, email } = await signedInBrowser()
        const origins: HeadersInit[] = [
            { 'Sec-Fetch-Site': 'cross-site' },
            { 'Sec-Fetch-Site': 'same-site' },
        ]
        for (const headers of origins) {
            const response = await client.post(path, { email }, { headers })
            expect(response.status).toBe(403)
            expect(response.headers.getSetCookie()).toEqual([])
        }

        const oldBrowser = new Request(site + path, {
            method: 'POST',
            headers: { Origin: 'https://evil.test' },
        })
        expect((await handler.fetch(oldBrowser)).status).toBe(403)
        const unknownSender = new Request(site + path, { method: 'POST' })
        expect((await handler.fetch(unknownSender)).status).toBe(403)
        expect(await signedInAs(client)).toBe(email)
    })
})

describe('panel', () => {
    const openPanel = async (client: Browser) => answerOf(await client.get(panelAccessPath))
    const refused = (status: number) => ({ status, cacheControl: 'private, no-store', body: '' })
    const allowed = refused(204)

    it('opens only for signed-in addresses on the list, checked on every request', async () => {
        const { client, email } = await signedInBrowser()
        const ordinary = await signedInBrowser()
        vi.stubEnv('PANEL_EMAILS', ` someone@example.com, ${email.toUpperCase()} ,`)

        expect(await openPanel(browser())).toEqual(refused(401))
        expect(await openPanel(ordinary.client)).toEqual(refused(403))
        expect(await openPanel(client)).toEqual(allowed)

        vi.stubEnv('PANEL_EMAILS', 'someone@example.com')
        expect(await openPanel(client)).toEqual(refused(403))
    })

    it.each([undefined, '', ' , '])('lets nobody in with the list %j', async (list) => {
        vi.stubEnv('PANEL_EMAILS', list)
        expect(await openPanel((await signedInBrowser()).client)).toEqual(refused(403))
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
            await client.get(panelAccessPath),
        ]) {
            expect(await answerOf(response)).toEqual(refusal(503, 'unavailable'))
        }
        expect(client.cookies).toEqual(before)
    }

    it('keeps the client signed in and says that it failed', async () => {
        const { client, email } = await signedInBrowser()
        vi.stubEnv('SUPABASE_URL', 'http://127.0.0.1:1')
        await expectUnavailable(client)
        expect((await client.post(signInCodePath, { email })).status).toBe(503)

        vi.unstubAllEnvs()
        expect(await signedInAs(client)).toBe(email)
    })

    it('stops waiting for an answer that never comes', { timeout: 20_000 }, async () => {
        const { client } = await signedInBrowser()
        const silentServer = createServer(() => {})
        await new Promise<void>((resolve) => silentServer.listen(0, resolve))
        onTestFinished(() => {
            silentServer.closeAllConnections()
            silentServer.close()
        })
        const { port } = silentServer.address() as AddressInfo
        vi.stubEnv('SUPABASE_URL', `http://127.0.0.1:${port}`)
        client.cookies.delete(access)
        await expectUnavailable(client)
    })

    it.each([
        [500, { error_code: 'unexpected_failure' }, 503, 'unavailable'],
        [401, { message: 'Invalid API key' }, 503, 'unavailable'],
        [
            429,
            { error_code: 'over_email_send_rate_limit', msg: 'email rate limit exceeded' },
            429,
            'tooMany',
        ],
        [429, { error_code: 'over_request_rate_limit' }, 429, 'tooMany'],
    ])('translates the answer %i %j', async (status, body, ownStatus, problem) => {
        const supabase = vi.spyOn(globalThis, 'fetch')
        supabase.mockImplementation(async () => Response.json(body, { status }))
        const headers = { 'CF-Connecting-IP': '203.0.113.7' }
        const response = await browser().post(signInCodePath, { email: newAddress() }, { headers })

        expect(await answerOf(response)).toEqual(refusal(ownStatus, problem))
        const sent = new Headers(supabase.mock.lastCall![1]!.headers)
        expect(sent.get('sb-forwarded-for')).toBe('203.0.113.7')
    })
})
