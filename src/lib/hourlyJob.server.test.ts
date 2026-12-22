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
import { panelVisitChangesPath, panelVisitsPath, siteUrl, visitRequestPath } from '../data/links.ts'
import worker from '../server.ts'
import { finishBackgroundWork } from '../test/backgroundWork.ts'
import { startMonitor } from '../test/fakeServer.ts'
import { query, removeEntries } from '../test/localDatabase.ts'
import { salonWeekIn } from '../test/salonWeek.ts'
import { askForLinks, storedFiles, upload, uploadPhotos } from '../test/photos.ts'
import { newAddress, removeClients, signedInBrowser, type Browser } from '../test/serverBrowser.ts'
import { dayMs, hourMs } from './calendarRules.ts'
import type { Delivery, Email } from './email.server.ts'
import type { PanelCalendar } from './panelCalendar.ts'

const mail = vi.hoisted(() => ({
    sent: [] as Email[],
    deliver: (() => 'sent') as (email: Email) => Delivery,
}))

vi.mock('./email.server', () => ({
    sendEmail: async (email: Email) => {
        const delivery = mail.deliver(email)
        if (delivery === 'sent') mail.sent.push(email)
        return delivery
    },
}))

const mostAttempts = 24
const client = { name: 'Ania Testowa', phone: '+48 512 345 678' }

// The job looks at the whole database. In the past it sees no visits of a developer or of other tests.
let year = randomInt(1989, 1995)
let friday: number
let klaudia: Browser
let ania: Browser
let klaudiaEmail: string
let aniaEmail: string

// In winter the salon is an hour ahead of UTC.
const at = (day: number, hour: number) => friday + day * dayMs + (hour - 1) * hourMs
const iso = (time: number) => new Date(time).toISOString()

async function runJob(time: number) {
    vi.setSystemTime(time)
    await worker.scheduled()
}

async function post(browser: Browser, path: string, body: object) {
    const response = await browser.post(path, body)
    await finishBackgroundWork()
    return response.status
}

const request = (start: number, browser = ania, photos: string[] = []) =>
    post(browser, visitRequestPath, {
        key: randomBytes(16).toString('hex'),
        selection: { styling: 'refill', length: 'M' },
        start: iso(start),
        details: { ...client, message: 'Tajna wiadomość' },
        photos,
        language: 'pl',
    })

const change = (body: object) => post(klaudia, panelVisitChangesPath, body)

const add = (start: number, { email = aniaEmail, language = 'pl' } = {}) =>
    change({
        change: 'add',
        start: iso(start),
        minutes: 60,
        selection: { styling: 'strengthening' },
        client: { ...client, email, language },
    })

async function visitId(address = aniaEmail) {
    const { visits }: PanelCalendar = await (await klaudia.get(panelVisitsPath)).json()
    return visits.find(({ email }) => email === address)!.id
}

function takeSubjects(address = aniaEmail) {
    const emails = mail.sent.splice(0)
    return emails.filter(({ to }) => to.includes(address)).map(({ subject }) => subject)
}

const errorLog = () => vi.mocked(console.error).mock.calls.flat().join('\n')

const reminder = expect.stringMatching(/^Przypomnienie o wizycie: /)
const expired = expect.stringMatching(/^Prośba o wizytę wygasła: /)

beforeAll(async () => {
    const [panel, visitor] = await Promise.all([signedInBrowser(), signedInBrowser()])
    klaudia = panel.client
    klaudiaEmail = panel.email
    ania = visitor.client
    aniaEmail = visitor.email
    vi.stubEnv('PANEL_EMAILS', klaudiaEmail)
})

beforeEach(() => {
    year += 1
    ;({ friday } = salonWeekIn(year))
    vi.setSystemTime(at(-4, 10))
    vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(async () => {
    await removeEntries(`starts_at between '${year}-01-01' and '${year}-12-31'`)
    mail.sent = []
    mail.deliver = () => 'sent'
    vi.restoreAllMocks()
})

afterAll(async () => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
    await removeClients()
})

describe('a reminder', () => {
    it('goes out once, from 8:00 on the day before', async () => {
        await add(at(0, 10))
        takeSubjects()

        await runJob(at(-1, 8) - 1)
        expect(takeSubjects()).toEqual([])

        vi.setSystemTime(at(-1, 8))
        await Promise.all([worker.scheduled(), worker.scheduled()])
        const [email] = mail.sent
        expect(email.text).toMatch(/Termin: piątek, .*10:00/)
        expect(email.text).not.toContain('24 godziny')
        expect(takeSubjects()).toEqual([reminder])

        await runJob(at(-1, 9))
        await runJob(at(0, 9))
        expect(takeSubjects()).toEqual([])
    })

    it('uses the language of the client', async () => {
        await add(at(0, 10), { language: 'de' })
        takeSubjects()
        await runJob(at(-1, 8))
        expect(takeSubjects()).toEqual([expect.stringMatching(/^Erinnerung .*Freitag, .*10:00$/)])
    })

    it('comes late rather than never when the job missed the day before', async () => {
        await add(at(0, 10))
        takeSubjects()
        await runJob(at(0, 9))
        expect(takeSubjects()).toEqual([reminder])
    })

    it('never comes after the visit has started', async () => {
        await add(at(0, 10))
        takeSubjects()
        await runJob(at(0, 10))
        expect(takeSubjects()).toEqual([])
    })

    it('follows the clock of the salon when it changes in the night before', async () => {
        const lastDayOfMarch = Date.UTC(year, 2, 31)
        const sunday = lastDayOfMarch - new Date(lastDayOfMarch).getUTCDay() * dayMs
        await add(sunday + dayMs + 8 * hourMs)
        takeSubjects()

        await runJob(sunday + 6 * hourMs - 1)
        expect(takeSubjects()).toEqual([])
        await runJob(sunday + 6 * hourMs)
        expect(takeSubjects()).toEqual([reminder])
    })

    it('is for the new time of a moved visit, also after one for the old time', async () => {
        await add(at(0, 10))
        await runJob(at(-1, 8))
        const id = await visitId()
        await change({ change: 'move', id, start: iso(at(7, 12)) })
        takeSubjects()

        await runJob(at(-1, 9))
        await runJob(at(0, 9))
        expect(takeSubjects()).toEqual([])
        await runJob(at(6, 8))
        expect(mail.sent[0].text).toMatch(/Termin: piątek, .*12:00/)
        expect(takeSubjects()).toEqual([reminder])
    })

    it('that failed is not sent for the old time after a move', async () => {
        await add(at(0, 10))
        mail.deliver = () => 'failed'
        await runJob(at(-1, 8))
        mail.deliver = () => 'sent'
        await change({ change: 'move', id: await visitId(), start: iso(at(7, 12)) })
        takeSubjects()

        await runJob(at(-1, 9))
        expect(takeSubjects()).toEqual([])
    })

    it('is not sent for a cancelled visit', async () => {
        await add(at(0, 10))
        await change({ change: 'cancel', id: await visitId(), message: '' })
        takeSubjects()
        await runJob(at(-1, 8))
        expect(takeSubjects()).toEqual([])
    })

    it('is left out when the client has just been told about the visit', async () => {
        vi.setSystemTime(at(-1, 12))
        await add(at(0, 10))
        takeSubjects()
        await runJob(at(-1, 13))
        expect(takeSubjects()).toEqual([])
    })
})

describe('a request without an answer', () => {
    it('is brought up to Klaudia once, after 12 hours', async () => {
        await request(at(0, 10))
        takeSubjects()

        await runJob(at(-4, 22) - 1)
        expect(takeSubjects(klaudiaEmail)).toEqual([])

        await runJob(at(-4, 22))
        expect(mail.sent[0].text).toContain(`${siteUrl}/admin`)
        expect(mail.sent[0].text).toContain(client.phone)
        expect(takeSubjects(klaudiaEmail)).toEqual([
            expect.stringMatching(/^Prośba bez odpowiedzi: piątek, .*10:00$/),
        ])

        await runJob(at(-4, 23))
        expect(mail.sent).toEqual([])
    })

    it('is not brought up once Klaudia has answered', async () => {
        await request(at(0, 10))
        const id = await visitId()
        await post(klaudia, panelVisitsPath, { id, answer: 'confirm', minutes: 60 })
        mail.sent = []
        await runJob(at(-4, 22))
        expect(mail.sent).toEqual([])
    })

    it('expires after 24 hours, and the client is told once', async () => {
        await request(at(0, 10))
        const id = await visitId()
        mail.sent = []

        await runJob(at(-3, 10))
        expect(mail.sent[0].text).toContain('Wybierz inny termin')
        expect(mail.sent).toHaveLength(1)
        expect(takeSubjects()).toEqual([expired])
        const [{ status }] = await query<{ status: string }>(
            `select status from calendar_entries where id = ${id}`,
        )
        expect(status).toBe('expired')

        await runJob(at(-3, 11))
        expect(mail.sent).toEqual([])
    })

    it('that expired because its time was needed is also reported to the client', async () => {
        await request(at(0, 10))
        vi.setSystemTime(at(-3, 10))
        await add(at(0, 10), { email: '' })
        mail.sent = []
        await runJob(at(-3, 11))
        expect(takeSubjects()).toEqual([expired])
    })
})

describe('an email that failed', () => {
    it('is sent by a later run and does not stop the others', async () => {
        const other = newAddress()
        await add(at(0, 10))
        await add(at(0, 12), { email: other })
        mail.sent = []

        mail.deliver = ({ to }) => (to.includes(aniaEmail) ? 'failed' : 'sent')
        await runJob(at(-1, 8))
        expect(takeSubjects(other)).toEqual([reminder])

        mail.deliver = () => 'sent'
        await runJob(at(-1, 9))
        expect(mail.sent).toHaveLength(1)
        expect(takeSubjects()).toEqual([reminder])
    })

    it('is tried a limited number of times and logged without client details', async () => {
        const deliver = vi.fn((): Delivery => 'failed')
        mail.deliver = deliver
        await add(at(60, 10))
        for (let hour = 1; hour < mostAttempts + 3; hour++) await runJob(at(-4, 10 + hour))

        expect(deliver).toHaveBeenCalledTimes(mostAttempts)
        expect(errorLog()).toContain(`(confirmed) failed, attempt ${mostAttempts} of`)
        for (const detail of [client.name, client.phone, aniaEmail]) {
            expect(errorLog()).not.toContain(detail)
        }
    }, 30_000)

    it.each([
        ['the answer of the mail server was lost', (): Delivery => 'unknown'],
        [
            'the server stopped while sending it',
            () => {
                throw new Error('stopped')
            },
        ],
    ])('is logged once and not sent again when %s', async (_, deliver) => {
        mail.deliver = deliver
        await add(at(60, 10))
        mail.deliver = () => 'sent'
        await runJob(at(-4, 11))
        await runJob(at(-4, 12))

        expect(mail.sent).toEqual([])
        expect(errorLog().match(/may not have arrived/g)).toHaveLength(1)
    })
})

it('spreads many emails over several runs', async () => {
    const hours = [8, 10, 12, 14, 16]
    for (const hour of hours) await add(at(0, hour))
    mail.sent = []

    await runJob(at(-1, 8))
    expect(mail.sent.length).toBeLessThan(hours.length)
    for (const hour of hours) await runJob(at(-1, hour + 1))
    expect(new Set(mail.sent.map(({ text }) => text)).size).toBe(hours.length)
    expect(takeSubjects()).toHaveLength(hours.length)
})

describe('the data of a client', () => {
    const oneYearAfter = (time: number) => new Date(time).setUTCFullYear(year + 1)
    const visitEnd = () => at(0, 11)

    async function traces(email: string) {
        const [found] = await query<Record<string, number>>(`
            select
                (select count(*)::int from clients where email = '${email}') as clients,
                (select count(*)::int from auth.users where email = '${email}') as accounts,
                (
                    select count(*)::int from auth.audit_log_entries
                    where payload ->> 'actor_username' = '${email}'
                ) as log`)
        return found
    }

    const savedVisits = () =>
        query(`
            select client_id, message, price::int, count(kind)::int as emails
            from visits
            join calendar_entries on calendar_entries.id = visits.entry_id
            left join visit_emails on visit_emails.entry_id = visits.entry_id
            where starts_at between '${year}-01-01' and '${year}-12-31'
            group by visits.entry_id`)

    it('is removed 12 months after the last visit, which stays without it', async () => {
        const { client: browser, email } = await signedInBrowser()
        const [photo] = await uploadPhotos(browser, 1)
        await request(at(0, 10), browser, [photo])
        const id = await visitId(email)
        await post(klaudia, panelVisitsPath, { id, answer: 'confirm', minutes: 60 })

        await runJob(oneYearAfter(visitEnd()) - 1)
        expect(await traces(email)).toMatchObject({ clients: 1, accounts: 1 })
        expect(await savedVisits()).toMatchObject([{ message: 'Tajna wiadomość' }])
        expect(await storedFiles([photo])).toHaveLength(1)

        await runJob(oneYearAfter(visitEnd()))
        expect(await traces(email)).toEqual({ clients: 0, accounts: 0, log: 0 })
        expect(await storedFiles([photo])).toEqual([])
        expect(await savedVisits()).toEqual([
            { client_id: null, message: null, price: 140, emails: 0 },
        ])
        await runJob(oneYearAfter(visitEnd()))
        expect(console.error).not.toHaveBeenCalled()
    })

    it('stays while there is a newer or an upcoming visit', async () => {
        const [newer, upcoming] = [newAddress(), newAddress()]
        await add(at(0, 10), { email: newer })
        await add(at(7, 10), { email: newer })
        await add(at(0, 12), { email: upcoming })
        await add(at(400, 12), { email: upcoming })

        await runJob(oneYearAfter(visitEnd()))
        expect(await traces(newer)).toMatchObject({ clients: 1 })
        expect(await traces(upcoming)).toMatchObject({ clients: 1 })
        await removeEntries(`starts_at between '${year + 1}-01-01' and '${year + 1}-12-31'`)
    })

    it('counts from the request when the visit was declined', async () => {
        const { client: browser, email } = await signedInBrowser()
        const requestedAt = Date.now()
        await request(at(0, 10), browser)
        const id = await visitId(email)
        await post(klaudia, panelVisitsPath, { id, answer: 'decline', message: 'Urlop' })

        await runJob(oneYearAfter(requestedAt) - 1)
        expect(await traces(email)).toMatchObject({ clients: 1 })
        await runJob(oneYearAfter(requestedAt) + 1000)
        expect(await traces(email)).toMatchObject({ clients: 0 })
    })
})

it('removes photos that were not sent within a day', async () => {
    const [sent, unsent] = await uploadPhotos(ania, 2)
    await request(at(0, 10), ania, [sent])

    await runJob(at(-3, 10) - 1)
    expect(await storedFiles([sent, unsent])).toHaveLength(2)
    await runJob(at(-3, 10))
    expect(await storedFiles([sent, unsent])).toEqual([{ name: sent }])
    expect(await query(`select id from visit_photos where id = '${unsent}'`)).toEqual([])
})

it('removes a forgotten photo again when it is uploaded late', async () => {
    const { client: browser, email } = await signedInBrowser()
    const { links } = await askForLinks(browser, 1)
    const [link] = links!
    await query(`delete from auth.users where email = '${email}'`)

    await runJob(at(-4, 11))
    expect((await upload(link)).ok).toBe(true)
    await runJob(at(-4, 13))
    expect(await storedFiles([link.id])).toEqual([])
    expect(await query(`select id from visit_photos where id = '${link.id}'`)).toEqual([])
})

describe('the monitor', () => {
    const well = '/check'
    const failed = '/check/fail'

    it('hears about an email that failed, until it is sent', async () => {
        const heard = await startMonitor()
        mail.deliver = () => 'failed'
        await add(at(60, 10))
        expect(heard).toEqual([failed])

        await runJob(at(-4, 11))
        mail.deliver = () => 'sent'
        await runJob(at(-4, 12))
        expect(heard).toEqual([failed, failed, well])
    })

    it.each(['remove_old_clients', 'take_unused_photos', 'start_hourly_job'])(
        'hears that %s failed',
        async (step) => {
            const heard = await startMonitor()
            const realFetch = globalThis.fetch
            vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) =>
                String(input).endsWith(`/rpc/${step}`)
                    ? Response.json({ code: 'XX000' }, { status: 500 })
                    : realFetch(input, init),
            )
            await runJob(at(-4, 11))
            expect(heard).toEqual([failed])
        },
    )

    it('does not stop the job when it cannot be reached', async () => {
        await add(at(0, 10))
        takeSubjects()
        vi.stubEnv('MONITOR_URL', 'http://127.0.0.1:1')
        onTestFinished(() => void vi.stubEnv('MONITOR_URL', undefined))
        await runJob(at(-1, 8))
        expect(takeSubjects()).toEqual([reminder])
        expect(errorLog()).toContain('The monitor could not be reached')
    })
})

it('logs that the database cannot be reached', async () => {
    const url = process.env.SUPABASE_URL
    vi.stubEnv('SUPABASE_URL', 'http://127.0.0.1:1')
    await worker.scheduled()
    vi.stubEnv('SUPABASE_URL', url)
    expect(errorLog()).toContain('The hourly job failed')
})
