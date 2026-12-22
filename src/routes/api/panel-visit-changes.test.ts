import { randomBytes, randomInt } from 'node:crypto'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    panelBlocksPath,
    panelClientRemovalsPath,
    panelClientsPath,
    sessionPath,
    panelVisitChangesPath,
    panelVisitsPath,
    visitRequestPath,
} from '../../data/links.ts'
import { dayMs, hourMs } from '../../lib/calendarRules.ts'
import type { Email } from '../../lib/email.server.ts'
import type { ChangeResult, PanelCalendar } from '../../lib/panelCalendar.ts'
import type { KnownClient } from '../../lib/panelRules.ts'
import { finishBackgroundWork } from '../../test/backgroundWork.ts'
import { query, removeEntries } from '../../test/localDatabase.ts'
import { salonWeekIn } from '../../test/salonWeek.ts'
import { browser, removeClients, signedInBrowser, type Browser } from '../../test/serverBrowser.ts'

const mail = vi.hoisted(() => ({ sent: [] as Email[], works: true }))

vi.mock('../../lib/email.server', () => ({
    sendEmail: async (email: Email) => {
        if (mail.works) mail.sent.push(email)
        return mail.works ? 'sent' : 'failed'
    },
}))

const email = 'ola@example.com'

// A random far year keeps test runs that share the database out of each other's way.
const firstYear = randomInt(2100, 8900)
let year = firstYear
let friday: number
let monday: number
let klaudia: Browser
let ania: Browser

// In winter the salon is an hour ahead of UTC.
const at = (hour: number, day = friday) => new Date(day + (hour - 1) * hourMs).toISOString()

async function change(body: object, client = klaudia) {
    const response = await client.post(panelVisitChangesPath, body)
    const result: ChangeResult = await response.json()
    await finishBackgroundWork()
    return { status: response.status, ...result }
}

const newVisit = (hour: number, contact: object = {}) => ({
    change: 'add',
    start: at(hour),
    minutes: 120,
    selection: { styling: 'strengthening' },
    client: { name: 'Ola', phone: '512 345 678', email: '', language: 'pl', ...contact },
})

const add = (hour: number, contact?: object) => change(newVisit(hour, contact))
const move = (id: number, start: string) => change({ change: 'move', id, start })
const cancel = (id: number, message = '') => change({ change: 'cancel', id, message })

async function visits() {
    const response = await klaudia.get(panelVisitsPath)
    const calendar: PanelCalendar = await response.json()
    return calendar.visits.filter(({ start }) => start.startsWith(`${year}-`))
}

async function addedVisit(hour: number, contact?: object) {
    expect(await add(hour, contact)).toEqual(saved)
    const added = (await visits()).find(({ start }) => Date.parse(start) === Date.parse(at(hour)))
    mail.sent = []
    return added!
}

async function requestVisit(hour: number, client = ania) {
    const response = await client.post(visitRequestPath, {
        key: randomBytes(16).toString('hex'),
        selection: { styling: 'strengthening' },
        start: at(hour),
        details: { name: 'Ania', phone: '+48 512 345 678', message: '' },
        language: 'pl',
    })
    await finishBackgroundWork()
    return response
}

const saved = { status: 200 }
const notFound = { status: 409, problem: 'notFound' }
const timeTaken = { status: 409, problem: 'timeTaken' }

beforeAll(async () => {
    const [panel, client] = await Promise.all([signedInBrowser(), signedInBrowser()])
    klaudia = panel.client
    ania = client.client
    vi.stubEnv('PANEL_EMAILS', panel.email)
})

beforeEach(() => {
    year += 1
    ;({ monday, friday } = salonWeekIn(year))
    vi.setSystemTime(monday)
})

afterEach(() => {
    Object.assign(mail, { sent: [], works: true })
})

afterAll(async () => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
    await removeEntries(`starts_at between '${firstYear}-12-31' and '${year}-12-31'`)
    await removeClients()
})

describe('adding a visit', () => {
    it('needs only a name and a phone number, and is confirmed without an email', async () => {
        expect(await add(10)).toEqual(saved)
        expect(await visits()).toMatchObject([
            {
                status: 'confirmed',
                name: 'Ola',
                email: null,
                minutes: 120,
                price: 130,
                inBooksy: false,
            },
        ])
        expect(mail.sent).toEqual([])
    })

    it('confirms it by email in the language of the client', async () => {
        await add(10, { email, language: 'de' })
        expect(mail.sent).toMatchObject([
            { to: [email], subject: expect.stringMatching(/^Termin bestätigt: Freitag, .*10:00$/) },
        ])
    })

    it('skips the booking window and the limit of two', async () => {
        vi.setSystemTime(friday + 6 * hourMs)
        for (const hour of [8, 10, 12]) expect(await add(hour)).toEqual(saved)
        const inHalfAYear = at(10, friday + 182 * dayMs)
        expect(await change({ ...newVisit(10), start: inHalfAYear })).toEqual(saved)
    })

    it('is refused over a request, and told what is in the way', async () => {
        await requestVisit(10)
        const { inTheWay, ...refusal } = await add(9)
        expect(refusal).toEqual(timeTaken)
        expect(inTheWay).toMatchObject([{ status: 'requested', name: 'Ania', minutes: 150 }])

        vi.setSystemTime(monday + dayMs)
        expect(await add(9)).toEqual(saved)
    })

    it('never saves two visits that arrive together for one time', async () => {
        const results = await Promise.all([add(10), add(11)])
        expect(results.map(({ status }) => status).sort()).toEqual([200, 409])
    })

    it.each([
        { start: '2020-01-03T09:00:00Z' },
        { start: 'tomorrow' },
        { minutes: 45 },
        { selection: {} },
        { clientId: '1' },
        { client: { name: 'Ola', phone: '', language: 'pl' } },
        { client: { name: 'Ola', phone: '512 345 678', email: 'ola@', language: 'pl' } },
        { client: { name: 'Ola', phone: '512 345 678' } },
    ])('is refused with %j', async (changes) => {
        expect(await change({ ...newVisit(10), ...changes })).toEqual({
            status: 400,
            problem: 'invalidChange',
        })
    })
})

describe('the clients of visits', () => {
    const newPhone = () => `+48 ${randomInt(100_000_000, 999_999_999)}`
    const add = (hour: number, contact: object, clientId?: number) =>
        change({ ...newVisit(hour, contact), clientId })

    async function find(contact: object) {
        const response = await klaudia.post(panelClientsPath, contact)
        const { clients }: { clients: KnownClient[] } = await response.json()
        return clients
    }

    const linkedClients = async () =>
        (
            await query<{ client_id: number }>(`
                select client_id from visits
                join calendar_entries on id = entry_id
                where starts_at between '${year}-01-01' and '${year}-12-31'
                order by starts_at`)
        ).map(({ client_id }) => client_id)

    it('are found by phone, with or without the country code, and by email', async () => {
        const phone = newPhone()
        const address = `Ewa-${randomBytes(4).toString('hex')}@example.com`
        await add(10, { name: 'Ewa', phone, email: address })
        const ewa = {
            id: expect.any(Number),
            name: 'Ewa',
            phone,
            email: address,
            hasConfirmedEmail: false,
        }

        expect(await find({ phone: phone.replace('+48 ', '') })).toEqual([ewa])
        expect(await find({ phone: '', email: address.toLowerCase() })).toEqual([ewa])
        expect(await find({ phone: phone.slice(0, 8), email: 'ewa' })).toEqual([])
    })

    it('are linked only when Klaudia picks them, and then keep the newest details', async () => {
        const phone = newPhone()
        await add(8, { name: 'Ewa', phone })
        await add(11, { name: 'Iza', phone })
        const [ewa, iza] = await linkedClients()
        expect(iza).not.toBe(ewa)

        expect(await add(14, { name: 'Ewa Nowa', phone }, ewa)).toEqual(saved)
        expect(await linkedClients()).toEqual([ewa, iza, ewa])
        expect((await visits()).map(({ name }) => name)).toEqual(['Ewa Nowa', 'Iza', 'Ewa Nowa'])
    })

    it('stay as they were when the time is taken', async () => {
        const phone = newPhone()
        await add(10, { name: 'Ewa', phone })
        const [ewa] = await linkedClients()
        expect(await add(10, { name: 'Iza', phone }, ewa)).toMatchObject(timeTaken)
        expect(await add(10, { name: 'Iza', phone })).toMatchObject(timeTaken)
        expect(await find({ phone })).toMatchObject([{ id: ewa, name: 'Ewa' }])
    })

    it('are recognised by their confirmed email, and added visits do not use up the limit', async () => {
        const { client, email } = await signedInBrowser()
        await add(8, { email: email.toUpperCase() })
        for (const hour of [10.5, 13]) {
            expect((await requestVisit(hour, client)).status).toBe(200)
        }
        expect(new Set(await linkedClients()).size).toBe(1)
        expect((await requestVisit(16, client)).status).toBe(409)
    })

    it('are the same when the email is the same, and get the newest name', async () => {
        const address = `ewa-${randomBytes(4).toString('hex')}@example.com`
        await add(8, { name: 'Ewa', email: address })
        await add(11, { name: 'Ola', phone: newPhone() })
        const [ewa, ola] = await linkedClients()

        await add(14, { name: 'Ewa Nowa', email: address.toUpperCase() })
        await add(17, { name: 'Ewa Druga', email: address }, ola)
        expect(await linkedClients()).toEqual([ewa, ola, ewa, ewa])
        expect((await visits()).map(({ name }) => name)).toEqual([
            'Ewa Druga',
            'Ola',
            'Ewa Druga',
            'Ewa Druga',
        ])
    })

    it('keep the email they confirmed, whatever Klaudia writes', async () => {
        const { client, email } = await signedInBrowser()
        await requestVisit(8, client)
        const [ania] = await linkedClients()
        mail.sent = []
        for (const [hour, written] of [
            [11, 'pomylka@example.com'],
            [14, ''],
        ] as const) {
            expect(await add(hour, { name: 'Ania', email: written }, ania)).toEqual(saved)
        }
        expect(mail.sent).toMatchObject([{ to: [email] }, { to: [email] }])
        expect((await visits()).map((visit) => visit.email)).toEqual([email, email, email])
    })

    it('can be removed on request, but not before an upcoming visit is cancelled', async () => {
        const { client, email } = await signedInBrowser()
        await requestVisit(8, client)
        const [ania] = await linkedClients()
        await add(11, { name: 'Ewa', email: `ewa-${randomBytes(4).toString('hex')}@example.com` })
        const remove = async () => {
            const response = await klaudia.post(panelClientRemovalsPath, { id: ania })
            return { status: response.status, ...(await response.json<ChangeResult>()) }
        }

        expect(await remove()).toEqual({ status: 409, problem: 'upcomingVisit' })
        expect(await find({ email })).toHaveLength(1)

        vi.setSystemTime(friday + dayMs)
        expect(await remove()).toEqual(saved)
        expect(await remove()).toEqual(saved)
        expect(await find({ email })).toEqual([])
        expect(await linkedClients()).toEqual([null, expect.any(Number)])
        expect(await (await client.get(sessionPath)).json()).toEqual({ email: null })
    })

    it('are removed only by the panel', async () => {
        expect((await ania.post(panelClientRemovalsPath, { id: 1 })).status).toBe(403)
        expect((await browser().post(panelClientRemovalsPath, { id: 1 })).status).toBe(401)
    })

    it('are not shown to a client', async () => {
        expect((await ania.post(panelClientsPath, { phone: '512 345 678' })).status).toBe(403)
        expect((await browser().post(panelClientsPath, { phone: '512 345 678' })).status).toBe(401)
    })
})

describe('moving a visit', () => {
    it('keeps its length, tells the client once and asks for Booksy again', async () => {
        const { id } = await addedVisit(10, { email, language: 'de' })
        await klaudia.post(panelVisitsPath, { id, answer: 'blockedInBooksy' })

        expect(await move(id, at(11))).toEqual(saved)
        expect(await move(id, at(11))).toEqual(saved)
        const [moved] = await visits()
        expect(moved).toMatchObject({ id, minutes: 120, inBooksy: false })
        expect(Date.parse(moved.start)).toBe(Date.parse(at(11)))
        expect(mail.sent).toMatchObject([
            { to: [email], subject: expect.stringMatching(/^Neuer Termin: Freitag, .*11:00$/) },
        ])

        expect(await move(id, at(14))).toEqual(saved)
        expect(mail.sent).toHaveLength(2)
    })

    it('never overlaps a visit, a request or a block', async () => {
        const { id } = await addedVisit(8)
        await addedVisit(10, { name: 'Ewa' })
        await requestVisit(12)
        await klaudia.post(panelBlocksPath, {
            change: 'save',
            start: at(15),
            minutes: 60,
            note: '',
        })
        const before = await visits()

        for (const [hour, name] of [
            [9, 'Ewa'],
            [13, 'Ania'],
            [15.5, null],
        ] as const) {
            const { inTheWay, ...refusal } = await move(id, at(hour))
            expect(refusal).toEqual(timeTaken)
            expect(inTheWay).toMatchObject([{ name }])
        }
        expect(await visits()).toEqual(before)
        expect(await move(id, at(16))).toEqual(saved)
    })

    it('sends only the current time when the first emails failed', async () => {
        mail.works = false
        await add(10, { email })
        const [{ id }] = await visits()
        await move(id, at(11))
        mail.works = true
        await move(id, at(12))
        expect(mail.sent.map(({ subject }) => subject)).toEqual([
            expect.stringMatching(/^Nowy termin wizyty: .*12:00$/),
        ])
    })
})

describe('cancelling a visit', () => {
    it('frees the time and gives the client the message', async () => {
        const { id } = await addedVisit(10, { email })
        expect(await cancel(id, ' Jestem chora. ')).toEqual(saved)
        expect(await visits()).toEqual([])
        expect(mail.sent).toMatchObject([
            {
                to: [email],
                subject: expect.stringMatching(/^Wizyta odwołana: piątek, .*10:00$/),
                text: expect.stringContaining('> Jestem chora.'),
            },
        ])
        expect(await cancel(id)).toEqual(notFound)
        expect(await move(id, at(12))).toEqual(notFound)
        expect(mail.sent).toHaveLength(1)
        expect(await add(10)).toEqual(saved)
    })

    it('sends nothing to a client without an address', async () => {
        const { id } = await addedVisit(10)
        await move(id, at(11))
        await cancel(id)
        expect(mail.sent).toEqual([])
    })
})

it('changes only confirmed visits that have not started', async () => {
    await requestVisit(10)
    const [{ id: requested }] = await visits()
    expect(await move(requested, at(14))).toEqual(notFound)
    expect(await cancel(requested)).toEqual(notFound)

    const { id: started } = await addedVisit(14)
    vi.setSystemTime(Date.parse(at(14)))
    expect(await move(started, at(18))).toEqual(notFound)
    expect(await cancel(started)).toEqual(notFound)
})

it('takes no changes from a client', async () => {
    expect((await ania.post(panelVisitChangesPath, newVisit(10))).status).toBe(403)
    expect((await browser().post(panelVisitChangesPath, newVisit(10))).status).toBe(401)
})
