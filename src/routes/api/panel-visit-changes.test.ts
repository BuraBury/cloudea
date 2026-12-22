import { randomBytes, randomInt } from 'node:crypto'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    panelBlocksPath,
    panelVisitChangesPath,
    panelVisitsPath,
    visitRequestPath,
} from '../../data/links.ts'
import type { Email } from '../../lib/email.server.ts'
import type { ChangeResult, PanelCalendar } from '../../lib/panelCalendar.ts'
import { finishBackgroundWork } from '../../test/backgroundWork.ts'
import { query } from '../../test/localDatabase.ts'
import { browser, removeClients, signedInBrowser, type Browser } from '../../test/serverBrowser.ts'

const mail = vi.hoisted(() => ({ sent: [] as Email[], works: true }))

vi.mock('../../lib/email.server', () => ({
    sendEmail: async (email: Email) => {
        if (mail.works) mail.sent.push(email)
        return mail.works ? 'sent' : 'failed'
    },
}))

const hourMs = 60 * 60 * 1000
const dayMs = 24 * hourMs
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

const requestVisit = (hour: number) =>
    ania.post(visitRequestPath, {
        key: randomBytes(16).toString('hex'),
        selection: { styling: 'strengthening' },
        start: at(hour),
        details: { name: 'Ania', phone: '+48 512 345 678', message: '' },
        language: 'pl',
    })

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
    const january10 = Date.UTC(year, 0, 10)
    friday = january10 + ((5 - new Date(january10).getUTCDay() + 7) % 7) * dayMs
    monday = friday - 4 * dayMs
    vi.setSystemTime(monday)
})

afterEach(() => {
    Object.assign(mail, { sent: [], works: true })
})

afterAll(async () => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
    await query(`
        delete from calendar_entries
        where starts_at between '${firstYear}-12-31' and '${year}-12-31'
        returning id`)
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
