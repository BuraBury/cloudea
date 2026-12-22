import { randomBytes, randomInt } from 'node:crypto'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    freeTimesPath,
    panelTourPath,
    panelVisitsPath,
    visitRequestPath,
} from '../../data/links.ts'
import type { PanelCalendar } from '../../lib/panelCalendar.ts'
import type { AnswerResult, PanelVisit } from '../../lib/panelRules.ts'
import { query } from '../../test/localDatabase.ts'
import { browser, removeClients, signedInBrowser, type Browser } from '../../test/serverBrowser.ts'

vi.mock('../../lib/visitEmails.server', () => ({ sendVisitEmails: () => {} }))

const hourMs = 60 * 60 * 1000
const dayMs = 24 * hourMs
const testRun = randomBytes(4).toString('hex')
const phone = '+48 512 345 678'

// A random far year keeps test runs that share the database out of each other's way.
let year = randomInt(2100, 8900)
let friday: number
let monday: number

function moveToNextYear() {
    year += 1
    const january10 = Date.UTC(year, 0, 10)
    friday = january10 + ((5 - new Date(january10).getUTCDay() + 7) % 7) * dayMs
    monday = friday - 4 * dayMs
    vi.setSystemTime(monday)
}

// In winter the salon is an hour ahead of UTC.
const onFriday = (hour: number) => new Date(friday + (hour - 1) * hourMs).toISOString()

let klaudia: Browser
let ania: Browser
let clientId: string

async function request(hour: number, message = '') {
    const name = `Ania ${testRun} ${year} ${hour}`
    const response = await ania.post(visitRequestPath, {
        key: randomBytes(16).toString('hex'),
        selection: { styling: 'strengthening' },
        start: onFriday(hour),
        details: { name, phone, message },
        language: 'de',
    })
    expect(response.status).toBe(200)
    return (await visits()).find((visit) => visit.name === name)!
}

async function visits() {
    const response = await klaudia.get(panelVisitsPath)
    const { visits: all }: { visits: PanelVisit[] } = await response.json()
    return all.filter(({ name }) => name?.startsWith(`Ania ${testRun} ${year} `))
}

async function answer(body: object, client = klaudia) {
    const response = await client.post(panelVisitsPath, body)
    const result: AnswerResult = await response.json()
    return { status: response.status, ...result }
}

const confirm = (id: number, minutes = 150) => answer({ id, answer: 'confirm', minutes })
const decline = (id: number, message = '') => answer({ id, answer: 'decline', message })

async function freeStarts() {
    const response = await browser().get(`${freeTimesPath}?styling=strengthening`)
    const { starts }: { starts: string[] } = await response.json()
    return starts
}

const saved = { status: 200 }
const notWaiting = { status: 409, problem: 'notWaiting' }

beforeAll(async () => {
    const [panel, client] = await Promise.all([signedInBrowser(), signedInBrowser()])
    klaudia = panel.client
    ania = client.client
    vi.stubEnv('PANEL_EMAILS', panel.email)
    const [{ id }] = await query<{ id: string }>(
        `select id from auth.users where email = '${client.email}'`,
    )
    clientId = id
})

beforeEach(moveToNextYear)

afterEach(() => {
    vi.restoreAllMocks()
})

afterAll(async () => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
    await query(`
        delete from calendar_entries
        where id in (select entry_id from visits where client_id = '${clientId}')
        returning id`)
    await removeClients()
})

describe('confirming', () => {
    it('keeps the visit in the calendar and frees what a shorter visit leaves', async () => {
        const { id, ...requested } = await request(10, 'Proszę o róż.')
        expect(requested).toMatchObject({
            status: 'requested',
            items: [{ id: 'strengthening', count: 1, price: 130 }],
            price: 130,
            minutes: 150,
            phone,
            message: 'Proszę o róż.',
            language: 'de',
        })
        expect(Date.parse(requested.expiresAt!)).toBe(monday + dayMs)

        expect(await confirm(id, 120)).toEqual(saved)
        vi.setSystemTime(monday + 2 * dayMs)
        expect(await visits()).toMatchObject([
            { id, status: 'confirmed', minutes: 120, expiresAt: null },
        ])
        const free = await freeStarts()
        expect(free).toContain(onFriday(12))
        expect(free).not.toContain(onFriday(11.5))
    })

    it('refuses a length that reaches another visit, says from when, and changes nothing', async () => {
        const first = await request(10)
        await request(13)

        const { takenFrom, ...refusal } = await confirm(first.id, 210)
        expect(refusal).toEqual({ status: 409, problem: 'timeTaken' })
        expect(Date.parse(takenFrom!)).toBe(Date.parse(onFriday(13)))
        expect(await visits()).toMatchObject([
            { id: first.id, status: 'requested', minutes: 150 },
            { status: 'requested' },
        ])
        expect(await confirm(first.id, 180)).toEqual(saved)
    })

    it('may reach over a request that has expired', async () => {
        await request(13)
        vi.setSystemTime(monday + dayMs)
        const { id } = await request(10)
        expect(await confirm(id, 240)).toEqual(saved)
    })
})

it('remembers which visits are blocked in Booksy', async () => {
    const [first, second] = [await request(10), await request(13)]
    await confirm(first.id)
    await confirm(second.id)
    expect(await answer({ id: first.id, answer: 'blockedInBooksy' })).toEqual(saved)
    expect(await visits()).toMatchObject([
        { id: first.id, inBooksy: true },
        { id: second.id, inBooksy: false },
    ])
})

describe('declining', () => {
    it('frees the time and keeps the message for the client', async () => {
        const { id } = await request(10)
        expect(await freeStarts()).not.toContain(onFriday(10))

        expect(await decline(id, ' Niestety nie dam rady. ')).toEqual(saved)
        expect(await visits()).toEqual([])
        expect(await freeStarts()).toContain(onFriday(10))
        expect(await query(`select decline_message from visits where entry_id = ${id}`)).toEqual([
            { decline_message: 'Niestety nie dam rady.' },
        ])
    })
})

describe('a request is answered only once', () => {
    it('after it was confirmed or declined', async () => {
        const [first, second] = [await request(10), await request(13)]
        await confirm(first.id)
        await decline(second.id)

        for (const { id } of [first, second]) {
            expect(await confirm(id)).toEqual(notWaiting)
            expect(await decline(id)).toEqual(notWaiting)
        }
        expect(await visits()).toMatchObject([{ id: first.id, status: 'confirmed' }])
    })

    it('when two answers arrive together', async () => {
        const { id } = await request(10)
        const answers = await Promise.all([confirm(id), decline(id)])
        expect(answers.map(({ status }) => status).sort()).toEqual([200, 409])
    })

    it('and not after it has expired', async () => {
        const { id } = await request(10)
        vi.setSystemTime(monday + dayMs)
        expect(await visits()).toEqual([])
        expect(await confirm(id)).toEqual(notWaiting)
        expect(await decline(id)).toEqual(notWaiting)
    })
})

it.each([
    { answer: 'confirm', minutes: 0 },
    { answer: 'confirm', minutes: 45 },
    { answer: 'confirm', minutes: 750 },
    { answer: 'confirm', minutes: '150' },
    { answer: 'decline', message: 'a'.repeat(501) },
    { answer: 'cancel' },
    { id: '1; drop table visits', answer: 'decline' },
])('refuses the impossible answer %j', async (changes) => {
    const { id } = await request(10)
    expect(await answer({ id, ...changes })).toEqual({ status: 400, problem: 'invalidAnswer' })
    expect(await visits()).toMatchObject([{ id, status: 'requested' }])
})

it('takes no answer from a client, not even for their own request', async () => {
    const { id } = await request(10)
    for (const [client, status] of [
        [ania, 403],
        [browser(), 401],
    ] as const) {
        const response = await client.post(panelVisitsPath, { id, answer: 'confirm', minutes: 150 })
        expect(response.status).toBe(status)
        expect(await response.text()).toBe('')
    }
    expect(await visits()).toMatchObject([{ id, status: 'requested' }])
})

it('introduces the panel until its tour was finished, and then never again', async () => {
    const needsTour = async () => {
        const response = await klaudia.get(panelVisitsPath)
        return ((await response.json()) as PanelCalendar).needsTour
    }
    expect(await needsTour()).toBe(true)
    expect((await ania.post(panelTourPath)).status).toBe(403)
    expect((await klaudia.post(panelTourPath)).status).toBe(204)
    expect(await needsTour()).toBe(false)
})
