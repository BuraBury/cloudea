import { randomBytes, randomInt } from 'node:crypto'
import {
    afterAll,
    afterEach,
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
    onTestFinished,
    vi,
} from 'vitest'
import { freeTimesPath, visitRequestPath } from '../../data/links.ts'
import { dayMs, hourMs } from '../../lib/calendarRules.ts'
import type { VisitAnswer } from '../../lib/visitRules.ts'
import { shortenTimeouts, startServer } from '../../test/fakeServer.ts'
import { query, removeEntries } from '../../test/localDatabase.ts'
import { salonWeekIn } from '../../test/salonWeek.ts'
import {
    browser,
    newAddress,
    removeClients,
    signedInBrowser,
    type Browser,
} from '../../test/serverBrowser.ts'

const rules = vi.hoisted(() => ({ isPublic: false, needConfirmation: true }))

vi.mock('../../data/links.ts', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../../data/links.ts')>()),
    get bookingIsPublic() {
        return rules.isPublic
    },
}))

vi.mock('../../lib/visitRules.ts', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../../lib/visitRules.ts')>()),
    get requestsNeedConfirmation() {
        return rules.needConfirmation
    },
}))

vi.mock('../../lib/visitEmails.server', () => ({ sendVisitEmails: () => {} }))

// A random far year keeps test runs that share the database out of each other's way.
let year = randomInt(2100, 8900)
let friday: number
let monday: number

// Every test gets a year of its own, so what the tests before it saved is in the past.
function moveToNextYear() {
    year += 1
    ;({ monday, friday } = salonWeekIn(year))
    vi.setSystemTime(monday)
}

// In winter the salon is an hour ahead of UTC.
const onFriday = (hour: number, week = 0) =>
    new Date(friday + week * 7 * dayMs + (hour - 1) * hourMs).toISOString()

const newKey = () => randomBytes(16).toString('hex')

const selection = { styling: 'refill', length: 'M', simple: 3 }
const details = { name: 'Ania Testowa', phone: '+48 512 345 678', message: 'Proszę o róż.' }

const requestFor = (start: string, changes: object = {}) => ({
    key: newKey(),
    selection,
    start,
    details,
    language: 'pl',
    ...changes,
})

let ania: Browser
let berta: Browser
let addresses: string[]

async function answerTo(client: Browser, body: object) {
    const response = await client.post(visitRequestPath, body)
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    const answer: VisitAnswer = await response.json()
    return { status: response.status, ...answer }
}

const accepted = { status: 200 }
const refused = (status: number, problem: string) => ({ status, problem })
const timeTaken = refused(409, 'timeTaken')

async function freeStarts() {
    const response = await browser().get(`${freeTimesPath}?styling=refill&length=M`)
    const { starts }: { starts: string[] } = await response.json()
    return starts
}

const ownEntries = () => `
    select entry_id from visits
    where client_id in (
        select id from clients
        where email in (${addresses.map((address) => `'${address}'`).join()})
    )`

const savedVisits = () =>
    query<Record<string, unknown>>(`
        select visits.*, clients.name, clients.phone, entries.status
        from visits
        join clients on clients.id = visits.client_id
        join calendar_entries as entries on entries.id = visits.entry_id
        where entry_id in (${ownEntries()}) and entries.starts_at > '${new Date(monday).toISOString()}'
        order by entries.starts_at`)

const decide = (status: string) =>
    query(`
        update calendar_entries set status = '${status}'
        where id in (${ownEntries()}) and starts_at > '${new Date(monday).toISOString()}'`)

beforeAll(async () => {
    const [first, second] = await Promise.all([signedInBrowser(), signedInBrowser()])
    ania = first.client
    berta = second.client
    addresses = [first.email, second.email]
})

beforeEach(() => {
    moveToNextYear()
    vi.stubEnv('PANEL_EMAILS', addresses.join())
})

afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
    Object.assign(rules, { isPublic: false, needConfirmation: true })
})

afterAll(async () => {
    vi.useRealTimers()
    await removeEntries(`id in (${ownEntries()})`)
    await removeClients()
})

describe('a request', () => {
    it('is saved with its prices, holds its time and says until when', async () => {
        const start = onFriday(10)
        const { status, visit } = await answerTo(ania, requestFor(start))

        expect(status).toBe(200)
        expect(visit).toMatchObject({
            price: 147.5,
            minutes: 150,
            items: [
                { id: 'refill', count: 1, price: 140, length: 'M' },
                { id: 'simple', count: 3, price: 2.5 },
            ],
        })
        expect(Date.parse(visit!.start)).toBe(Date.parse(start))
        expect(Date.parse(visit!.expiresAt!)).toBe(monday + dayMs)

        const free = await freeStarts()
        expect(free).not.toContain(start)
        expect(free).not.toContain(onFriday(12))
        expect(free).toContain(onFriday(12.5))
        expect(await savedVisits()).toMatchObject([
            { ...details, status: 'requested', language: 'pl' },
        ])
    })

    it('ignores a price, length and status from the browser', async () => {
        const forged = { price: 1, minutes: 30, items: [], status: 'confirmed' }
        const { visit } = await answerTo(ania, requestFor(onFriday(10), forged))
        expect(visit).toMatchObject({ price: 147.5, minutes: 150 })
        expect(visit!.expiresAt).not.toBeNull()
    })

    it('is confirmed at once when requests need no confirmation', async () => {
        rules.needConfirmation = false
        const { visit } = await answerTo(ania, requestFor(onFriday(10)))
        expect(visit!.expiresAt).toBeNull()
        expect(await savedVisits()).toMatchObject([{ status: 'confirmed' }])

        vi.setSystemTime(monday + 2 * dayMs)
        expect(await freeStarts()).not.toContain(onFriday(10))
    })

    it('leaves an anonymous visit when the account and the details are removed', async () => {
        const { client, email } = await signedInBrowser()
        vi.stubEnv('PANEL_EMAILS', email)
        await answerTo(client, requestFor(onFriday(10)))
        const [{ id }] = await query<{ id: number }>(`
            update clients set name = null, phone = null, email = null
            where email = '${email}'
            returning id`)
        const itsVisit = `(select entry_id from visits where client_id = ${id})`
        onTestFinished(() => removeEntries(`id in ${itsVisit}`))
        await query(`delete from auth.users where email = '${email}'`)

        expect(await freeStarts()).not.toContain(onFriday(10))
        expect(
            await query(`
                select account_id, price::float from visits
                join clients on clients.id = visits.client_id
                where client_id = ${id}`),
        ).toEqual([{ account_id: null, price: 147.5 }])
    })
})

describe('a taken time', () => {
    it('goes to exactly one of two clients who ask at once', async () => {
        for (let round = 0; round < 3; round += 1) {
            moveToNextYear()
            const answers = await Promise.all([
                answerTo(ania, requestFor(onFriday(10))),
                answerTo(berta, requestFor(onFriday(11))),
            ])
            expect(answers.filter(({ status }) => status === 200)).toHaveLength(1)
            expect(answers).toContainEqual(timeTaken)
            expect(await savedVisits()).toHaveLength(1)
        }
    })

    it('is refused when it is blocked or confirmed, but not right after', async () => {
        const [{ id }] = await query<{ id: number }>(`
            insert into calendar_entries (status, starts_at, ends_at)
            values ('blocked', '${onFriday(9)}', '${onFriday(10.5)}')
            returning id`)
        onTestFinished(async () => {
            await query(`delete from calendar_entries where id = ${id}`)
        })
        expect(await answerTo(ania, requestFor(onFriday(10)))).toEqual(timeTaken)
        expect(await answerTo(ania, requestFor(onFriday(10.5)))).toMatchObject(accepted)

        await decide('confirmed')
        vi.setSystemTime(monday + 2 * dayMs)
        expect(await answerTo(berta, requestFor(onFriday(10.5)))).toEqual(timeTaken)
        expect(await freeStarts()).not.toContain(onFriday(10.5))
    })
})

describe('an expired request', () => {
    it('frees its time after 24 hours without a scheduled job', async () => {
        const start = onFriday(10)
        await answerTo(ania, requestFor(start))

        vi.setSystemTime(monday + dayMs - 1)
        expect(await freeStarts()).not.toContain(start)
        expect(await answerTo(berta, requestFor(start))).toEqual(timeTaken)

        vi.setSystemTime(monday + dayMs)
        expect(await freeStarts()).toContain(start)
        expect(await answerTo(berta, requestFor(start))).toMatchObject(accepted)
    })

    it('no longer counts towards the limit', async () => {
        await answerTo(ania, requestFor(onFriday(8)))
        await answerTo(ania, requestFor(onFriday(12)))
        vi.setSystemTime(monday + dayMs)
        expect(await answerTo(ania, requestFor(onFriday(16)))).toMatchObject(accepted)
    })
})

describe('the limit of two', () => {
    const limitReached = refused(409, 'limitReached')

    it('counts requests and confirmed visits until they start', async () => {
        await answerTo(ania, requestFor(onFriday(8)))
        await decide('confirmed')
        await answerTo(ania, requestFor(onFriday(12)))
        expect(await answerTo(ania, requestFor(onFriday(16)))).toEqual(limitReached)
        expect(await answerTo(berta, requestFor(onFriday(16)))).toMatchObject(accepted)

        await decide('confirmed')
        vi.setSystemTime(Date.parse(onFriday(8)) - 1)
        expect(await answerTo(ania, requestFor(onFriday(8, 1)))).toEqual(limitReached)
        vi.setSystemTime(onFriday(8))
        expect(await answerTo(ania, requestFor(onFriday(8, 1)))).toMatchObject(accepted)
    })

    it.each(['declined', 'cancelled'])('does not count %s visits', async (status) => {
        await answerTo(ania, requestFor(onFriday(8)))
        await answerTo(ania, requestFor(onFriday(12)))
        await decide(status)
        expect(await answerTo(ania, requestFor(onFriday(8)))).toMatchObject(accepted)
    })

    it('holds when one client sends several requests at once', async () => {
        for (let round = 0; round < 5; round += 1) {
            moveToNextYear()
            const answers = await Promise.all(
                [8, 11, 14, 17].map((hour) => answerTo(ania, requestFor(onFriday(hour)))),
            )
            expect(answers.filter(({ status }) => status === 200)).toHaveLength(2)
            expect(answers.filter(({ problem }) => problem === 'limitReached')).toHaveLength(2)
        }
    })
})

describe('sending twice', () => {
    it('saves one request and answers the same, at once or later', async () => {
        const request = requestFor(onFriday(10))
        const [first, second] = await Promise.all([
            answerTo(ania, request),
            answerTo(ania, request),
        ])
        expect(first).toMatchObject(accepted)
        expect(second).toEqual(first)

        vi.setSystemTime(monday + hourMs)
        expect(await answerTo(ania, request)).toEqual(first)
        expect(await savedVisits()).toHaveLength(1)
    })

    it('gives the same answer when the limit has been reached', async () => {
        await answerTo(ania, requestFor(onFriday(8)))
        const request = requestFor(onFriday(12))
        const first = await answerTo(ania, request)
        expect(await answerTo(ania, request)).toEqual(first)
    })

    it.each([
        ['time', () => ({ start: onFriday(14) })],
        ['services', () => ({ selection: { removal: true } })],
        ['phone number', () => ({ details: { ...details, phone: '600 100 200' } })],
    ])('replaces an unanswered request when its %s has changed', async (_, change) => {
        const request = requestFor(onFriday(10))
        await answerTo(ania, request)
        const changed = { ...request, ...change() }
        const answer = await answerTo(ania, changed)
        expect(answer).toMatchObject(accepted)
        expect(Date.parse(answer.visit!.start)).toBe(Date.parse(changed.start))

        const saved = await savedVisits()
        expect(saved).toHaveLength(1)
        expect(saved[0]).toMatchObject({
            phone: changed.details.phone,
            status: 'requested',
        })
        expect(Number(saved[0].price)).toBe(answer.visit!.price)
        expect(await answerTo(ania, changed)).toEqual(answer)
    })

    it('keeps the first request when the new time is taken', async () => {
        const request = requestFor(onFriday(10))
        await answerTo(ania, request)
        await answerTo(berta, requestFor(onFriday(14)))
        expect(await answerTo(ania, { ...request, start: onFriday(14) })).toEqual(timeTaken)
        expect(await answerTo(berta, requestFor(onFriday(10)))).toEqual(timeTaken)
    })

    it('keeps a visit that is already confirmed', async () => {
        const request = requestFor(onFriday(10))
        const first = await answerTo(ania, request)
        await decide('confirmed')
        const answer = await answerTo(ania, { ...request, start: onFriday(14) })
        expect(answer.visit!.start).toBe(first.visit!.start)
        expect(await savedVisits()).toHaveLength(1)
    })

    it('never shows the request of another client with the same key', async () => {
        const request = requestFor(onFriday(10))
        await answerTo(ania, request)
        expect(await answerTo(berta, request)).toEqual(timeTaken)

        const own = { ...request, start: onFriday(14), selection: { removal: true } }
        expect((await answerTo(berta, own)).visit).toMatchObject({ price: 50, minutes: 30 })
    })
})

describe('the server checks', () => {
    it.each([
        ['ending after closing time', 18],
        ['off the half hour', 10.25],
    ])('that the visit is not %s', async (_, hour) => {
        expect(await answerTo(ania, requestFor(onFriday(hour)))).toEqual(timeTaken)
    })

    it('that the visit is at least 24 hours away', async () => {
        const start = onFriday(10)
        const latest = Date.parse(start) - dayMs
        vi.setSystemTime(latest + 1)
        expect(await answerTo(ania, requestFor(start))).toEqual(timeTaken)
        vi.setSystemTime(latest)
        expect(await answerTo(ania, requestFor(start))).toMatchObject(accepted)
    })

    it.each([
        { selection: { aura: true } },
        { selection: undefined },
        { key: 'mine' },
        { start: 'tomorrow' },
        { language: 'en' },
    ])('that the request is possible: %j', async (changes) => {
        expect(await answerTo(ania, requestFor(onFriday(10), changes))).toEqual(
            refused(400, 'invalidRequest'),
        )
    })

    it.each([
        [{ name: '123' }, ['name']],
        [{ name: 'a'.repeat(101) }, ['name']],
        [{ phone: '12345678' }, ['phone']],
        [{ phone: '000 000 000' }, ['phone']],
        [{ phone: 'tel. 512345678' }, ['phone']],
        [{ phone: '512 345 678 512 345 678' }, ['phone']],
        [{ message: 'a'.repeat(501) }, ['message']],
        [{ name: 5, phone: null }, ['name', 'phone']],
    ])('the details %j', async (wrong, invalidFields) => {
        const request = requestFor(onFriday(10), { details: { ...details, ...wrong } })
        expect(await answerTo(ania, request)).toEqual({
            ...refused(400, 'invalidDetails'),
            invalidFields,
        })
    })

    it.each(['512-345-678', '(+48) 512 345 678', '03581 / 123456', '+49 (0)1512 3456789'])(
        'but accepts the phone number %s',
        async (phone) => {
            const request = requestFor(onFriday(10), {
                details: { ...details, phone, message: '' },
            })
            expect(await answerTo(ania, request)).toMatchObject(accepted)
            expect(await savedVisits()).toMatchObject([{ phone, message: null }])
        },
    )

    it('but accepts characters the database cannot store, without keeping them', async () => {
        const name = ' Ania\u0000\ud800 Testowa '
        const message = 'Pierwsza\nDruga 👩‍🎨'
        const request = requestFor(onFriday(10), { details: { ...details, name, message } })
        expect(await answerTo(ania, request)).toMatchObject(accepted)
        expect(await savedVisits()).toMatchObject([{ name: 'Ania Testowa', message }])
    })
})

describe('sending', () => {
    it('needs a session', async () => {
        const stranger = browser()
        const signedOut = refused(401, 'signedOut')
        expect(await answerTo(stranger, requestFor(onFriday(10)))).toEqual(signedOut)
        stranger.cookies.set('__Host-access', 'nonsense')
        expect(await answerTo(stranger, requestFor(onFriday(10)))).toEqual(signedOut)
    })

    it('is only for the panel addresses while booking is hidden, then for everybody', async () => {
        vi.stubEnv('DEV', false)
        vi.stubEnv('PANEL_EMAILS', newAddress())
        expect(await answerTo(ania, requestFor(onFriday(10)))).toEqual(refused(403, 'notOpen'))
        expect(await savedVisits()).toEqual([])

        rules.isPublic = true
        expect(await answerTo(ania, requestFor(onFriday(10)))).toMatchObject(accepted)
    })

    it('is refused from another site', async () => {
        const headers = { 'Sec-Fetch-Site': 'cross-site' }
        const response = await ania.post(visitRequestPath, requestFor(onFriday(10)), { headers })
        expect(response.status).toBe(403)
        expect(await savedVisits()).toEqual([])
    })

    it.each(['anon', 'authenticated'])('is closed to the database role %s', async (role) => {
        const [access] = await query(`
            select
                has_table_privilege('${role}', 'visits', 'select, insert, update, delete') as visits,
                has_any_column_privilege('${role}', 'calendar_entries', 'insert, update') as entries,
                has_function_privilege(
                    '${role}',
                    (select oid from pg_proc where proname = 'request_visit'),
                    'execute'
                ) as request`)
        expect(access).toEqual({ visits: false, entries: false, request: false })
    })
})

describe('without a working database', () => {
    const unavailable = refused(503, 'unavailable')
    const errors = vi.fn()

    beforeEach(() => {
        errors.mockReset()
        vi.spyOn(console, 'error').mockImplementation(errors)
    })

    const usualHours = { '/rest/v1/changed_days': { status: 200, body: [] } }

    async function replaceDatabase(answers: Record<string, { status: number; body: object }>) {
        const realUrl = process.env.SUPABASE_URL
        const url = await startServer(async ({ url = '', headers }, response) => {
            if (url.startsWith('/rest/')) {
                const answer = answers[url.split('?')[0]]
                if (answer) response.writeHead(answer.status).end(JSON.stringify(answer.body))
                return
            }
            const { authorization = '', apikey = '' } = headers
            const real = await fetch(realUrl + url, {
                headers: { authorization, apikey: String(apikey) },
            })
            response.writeHead(real.status).end(await real.text())
        })
        vi.stubEnv('SUPABASE_URL', url)
    }

    it('says so when the connection is refused', async () => {
        vi.stubEnv('SUPABASE_URL', 'http://127.0.0.1:1')
        expect(await answerTo(ania, requestFor(onFriday(10)))).toEqual(unavailable)
    })

    it.each([
        ['the opening hours', {}, 'The opening hours could not be read'],
        ['the saved request', usualHours, 'The visit request could not be saved'],
    ])('stops waiting for %s when no answer comes', async (_, answers, message) => {
        shortenTimeouts()
        await replaceDatabase(answers)
        expect(await answerTo(ania, requestFor(onFriday(10)))).toEqual(unavailable)
        expect(errors).toHaveBeenCalledWith(message, 'TimeoutError')
    })

    it('keeps what the client wrote out of the log', async () => {
        await replaceDatabase({
            ...usualHours,
            '/rest/v1/rpc/request_visit': {
                status: 400,
                body: { code: '23514', message: details.name, details: details.phone },
            },
        })
        expect(await answerTo(ania, requestFor(onFriday(10)))).toEqual(unavailable)

        const logged = JSON.stringify(errors.mock.calls)
        expect(logged).toContain('23514')
        for (const written of Object.values(details)) expect(logged).not.toContain(written)
    })
})
