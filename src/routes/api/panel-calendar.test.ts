import { randomBytes, randomInt } from 'node:crypto'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    freeTimesPath,
    panelBlocksPath,
    panelHoursPath,
    panelVisitsPath,
    visitRequestPath,
} from '../../data/links.ts'
import type { ChangeResult, HoursChange, PanelCalendar } from '../../lib/panelCalendar.ts'
import { query } from '../../test/localDatabase.ts'
import { browser, removeClients, signedInBrowser, type Browser } from '../../test/serverBrowser.ts'

vi.mock('../../lib/visitEmails.server', () => ({ sendVisitEmails: () => {} }))

const hourMs = 60 * 60 * 1000
const dayMs = 24 * hourMs

// A random far year keeps test runs that share the database out of each other's way.
const firstYear = randomInt(2100, 8900)
let year = firstYear
let friday: number
let monday: number

function moveToNextYear() {
    year += 1
    const january10 = Date.UTC(year, 0, 10)
    friday = january10 + ((5 - new Date(january10).getUTCDay() + 7) % 7) * dayMs
    monday = friday - 4 * dayMs
    vi.setSystemTime(monday)
}

const dateOf = (day: number) => new Date(day).toISOString().slice(0, 10)

// In winter the salon is an hour ahead of UTC.
const at = (hour: number, day = friday) => new Date(day + (hour - 1) * hourMs).toISOString()

let klaudia: Browser
let ania: Browser

async function change(path: string, body: object, client = klaudia) {
    const response = await client.post(path, body)
    const result: ChangeResult = await response.json()
    return { status: response.status, ...result }
}

type BlockChanges = { id?: number; minutes?: number; note?: string; start?: string }

const block = (hour: number, changes: BlockChanges = {}) =>
    change(panelBlocksPath, {
        change: 'save',
        start: at(hour),
        minutes: 120,
        note: '',
        ...changes,
    })

const setHours = (day: number, hours: HoursChange['hours'], to = day) =>
    change(panelHoursPath, { from: dateOf(day), to: dateOf(to), hours })

async function calendar() {
    const response = await klaudia.get(panelVisitsPath)
    const { visits, blocks, changedDays }: PanelCalendar = await response.json()
    const isThisYear = ({ start }: { start: string }) => start.startsWith(`${year}-`)
    return {
        visits: visits.filter(isThisYear),
        blocks: blocks.filter(isThisYear),
        changedDays: changedDays.filter(({ day }) => new Date(day).getUTCFullYear() === year),
    }
}

const requestVisit = (hour: number, name = 'Ania', day = friday) =>
    ania.post(visitRequestPath, {
        key: randomBytes(16).toString('hex'),
        selection: { styling: 'strengthening' },
        start: at(hour, day),
        details: { name, phone: '+48 512 345 678', message: '' },
        language: 'pl',
    })

async function freeStarts(day = friday) {
    const response = await browser().get(`${freeTimesPath}?styling=strengthening`)
    const { starts }: { starts: string[] } = await response.json()
    return starts.filter((start) => start.startsWith(dateOf(day)))
}

const saved = { status: 200 }

beforeAll(async () => {
    const [panel, client] = await Promise.all([signedInBrowser(), signedInBrowser()])
    klaudia = panel.client
    ania = client.client
    vi.stubEnv('PANEL_EMAILS', panel.email)
})

beforeEach(moveToNextYear)

afterEach(() => {
    vi.restoreAllMocks()
})

afterAll(async () => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
    const years = `between '${firstYear}-12-31' and '${year}-12-31'`
    await query(`delete from calendar_entries where starts_at ${years} returning id`)
    await query(`delete from changed_days where day ${years} returning day`)
    await removeClients()
})

describe('a block', () => {
    it('takes its time off the booking page until it is moved or removed', async () => {
        expect(await freeStarts()).toContain(at(10))
        expect(await block(10, { note: ' Booksy ' })).toEqual(saved)
        expect(await freeStarts()).not.toContain(at(10))
        expect((await requestVisit(10)).status).toBe(409)

        const [{ id, ...added }] = (await calendar()).blocks
        expect(added).toMatchObject({ minutes: 120, note: 'Booksy' })

        expect(await block(11, { id, minutes: 60 })).toEqual(saved)
        expect((await calendar()).blocks).toMatchObject([{ id, minutes: 60, note: null }])
        expect(await freeStarts()).toContain(at(8))
        expect(await freeStarts()).toContain(at(12))

        expect(await change(panelBlocksPath, { change: 'remove', id })).toEqual(saved)
        expect((await calendar()).blocks).toEqual([])
        expect(await freeStarts()).toContain(at(10))
    })

    it('can last for days', async () => {
        const saturday = friday + dayMs
        expect(await block(16, { minutes: 20 * 60 })).toEqual(saved)
        expect((await freeStarts()).at(-1)).toBe(at(13.5))
        expect((await freeStarts(saturday))[0]).toBe(at(12, saturday))
    })

    it('is refused over a request or another block, and told what is in the way', async () => {
        await requestVisit(10)
        await block(14)

        const { inTheWay, ...refusal } = await block(12, { minutes: 180 })
        expect(refusal).toEqual({ status: 409, problem: 'timeTaken' })
        expect(inTheWay).toMatchObject([
            { status: 'requested', name: 'Ania', minutes: 150 },
            { status: 'blocked', name: null, minutes: 120 },
        ])
        expect(Date.parse(inTheWay![0].start)).toBe(Date.parse(at(10)))

        const { blocks } = await calendar()
        expect(blocks).toHaveLength(1)
        expect(await block(11, { id: blocks[0].id })).toMatchObject({ problem: 'timeTaken' })
        expect((await calendar()).blocks).toEqual(blocks)
    })

    it('may take the time of a request that has expired', async () => {
        await requestVisit(10)
        vi.setSystemTime(monday + dayMs)
        expect(await block(10)).toEqual(saved)
    })

    it('can only be a block, never a visit', async () => {
        await requestVisit(10)
        const [{ id }] = (await calendar()).visits
        await change(panelBlocksPath, { change: 'remove', id })
        expect(await block(15, { id })).toEqual({ status: 409, problem: 'notFound' })
        expect((await calendar()).visits).toMatchObject([{ id, status: 'requested' }])
    })

    it.each<BlockChanges>([
        { minutes: 0 },
        { minutes: 50 },
        { minutes: 367 * 24 * 60 },
        { start: 'tomorrow' },
        { start: '2020-01-03T09:00:00Z' },
        { note: 'a'.repeat(201) },
    ])('is refused with %j', async (changes) => {
        expect(await block(10, changes)).toEqual({ status: 400, problem: 'invalidChange' })
    })
})

describe('changed opening hours', () => {
    it('close it without touching its visits, until they are as usual again', async () => {
        await requestVisit(10)
        expect(await setHours(friday, 'closed')).toEqual(saved)
        expect(await freeStarts()).toEqual([])
        expect((await requestVisit(14)).status).toBe(409)
        expect(await calendar()).toMatchObject({
            visits: [{ status: 'requested' }],
            changedDays: [{ day: friday, hours: null }],
        })

        expect(await setHours(friday, 'usual')).toEqual(saved)
        expect((await calendar()).changedDays).toEqual([])
        expect(await freeStarts()).toContain(at(14))
    })

    it('close and reopen a whole span of days', async () => {
        const saturday = friday + dayMs
        const nextFriday = friday + 7 * dayMs
        expect(await setHours(monday, 'closed', saturday)).toEqual(saved)
        expect((await calendar()).changedDays).toHaveLength(6)
        expect(await freeStarts(saturday)).toEqual([])
        expect(await freeStarts(nextFriday)).not.toEqual([])

        await setHours(friday, 'usual', nextFriday)
        expect((await calendar()).changedDays).toHaveLength(4)
        expect(await freeStarts(saturday)).not.toEqual([])
    })

    it('open a day that is usually closed', async () => {
        const wednesday = friday - 2 * dayMs
        expect(await freeStarts(wednesday)).toEqual([])
        await setHours(wednesday, 'closed')
        expect(await setHours(wednesday, { opens: 9.5, closes: 13 })).toEqual(saved)
        expect(await freeStarts(wednesday)).toEqual(
            [9.5, 10, 10.5].map((hour) => at(hour, wednesday)),
        )
        expect((await requestVisit(11, 'Ania', wednesday)).status).toBe(409)
        expect((await requestVisit(10, 'Ania', wednesday)).status).toBe(200)
    })

    it.each([
        { hours: { opens: 12, closes: 10 } },
        { hours: { opens: 8.2, closes: 10 } },
        { hours: { opens: 8 } },
        { hours: 'open' },
        { from: '2020-01-03', hours: 'closed' },
        { to: '9999-02-31', hours: 'closed' },
        { to: '9999-12-31', hours: 'closed' },
        { to: '2020-01-03', hours: 'closed' },
    ])('are refused with %j', async (changes) => {
        expect(
            await change(panelHoursPath, {
                from: dateOf(friday),
                to: dateOf(friday),
                ...changes,
            }),
        ).toEqual({
            status: 400,
            problem: 'invalidChange',
        })
    })
})

it('takes no changes from a client', async () => {
    for (const path of [panelBlocksPath, panelHoursPath]) {
        expect((await ania.post(path, {})).status).toBe(403)
        expect((await browser().post(path, {})).status).toBe(401)
    }
})
