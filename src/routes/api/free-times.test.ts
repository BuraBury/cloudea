import { execFile } from 'node:child_process'
import { randomInt } from 'node:crypto'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { promisify } from 'node:util'
import handler from '@tanstack/react-start/server-entry'
import { afterAll, afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { weeklyHours } from '../../lib/calendarRules.ts'

const run = promisify(execFile)

async function query(sql: string): Promise<{ id: number }[]> {
    const { stdout } = await run('node_modules/.bin/supabase', [
        ...['db', 'query', '--agent', 'no', '--output-format', 'json'],
        sql,
    ])
    return JSON.parse(stdout)
}

const createdIds: number[] = []

type Entry = [start: string, end: string, status?: string]

async function fillCalendar(...entries: Entry[]) {
    const values = entries.map(
        ([start, end, status = 'confirmed']) =>
            `('${status}', '${start} Europe/Warsaw', '${end} Europe/Warsaw')`,
    )
    const rows = await query(
        `insert into calendar_entries (status, starts_at, ends_at) values ${values.join()} returning id`,
    )
    createdIds.push(...rows.map(({ id }) => id))
}

async function clearCalendar() {
    if (createdIds.length === 0) return
    await query(`delete from calendar_entries where id in (${createdIds.join()}) returning id`)
    createdIds.length = 0
}

const dateAfter = (date: string, days: number) => {
    const result = new Date(`${date}T12:00Z`)
    result.setUTCDate(result.getUTCDate() + days)
    return result.toISOString().slice(0, 10)
}

const lastSundayOf = (month: string) => {
    const lastDay = `${month}-31`
    return dateAfter(lastDay, -new Date(lastDay).getUTCDay())
}

// A random far year keeps test runs that share the database out of each other's way.
const year = randomInt(2100, 9000)
const springChange = lastSundayOf(`${year}-03`)
const autumnChange = lastSundayOf(`${year}-10`)
const friday = dateAfter(springChange, -9)
const saturday = dateAfter(friday, 1)
const monday = dateAfter(friday, -4)

const { opens, closes } = weeklyHours.friday!
const refillHours = 2.5

const clockTime = (hour: number) =>
    `${Math.floor(hour)}`.padStart(2, '0') + (hour % 1 ? ':30' : ':00')

const everyHalfHour = (first: number, last: number) =>
    Array.from({ length: (last - first) * 2 + 1 }, (_, index) => clockTime(first + index / 2))

const refill = '?styling=refill&length=M'
const removal = '?removal=true'
const wholeDay = everyHalfHour(opens, closes - refillHours)

type Answer = { starts: string[] }

const getFreeTimes = (search: string) =>
    handler.fetch(new Request(`http://localhost/api/free-times${search}`))

async function freeTimes(search: string) {
    const response = await getFreeTimes(search)
    expect(response.status).toBe(200)
    const { starts }: Answer = await response.json()
    return starts
}

const salonTime = new Intl.DateTimeFormat('sv', {
    timeZone: 'Europe/Warsaw',
    dateStyle: 'short',
    timeStyle: 'short',
})

async function freeHours(date: string, search: string) {
    const starts = (await freeTimes(search)).map((start) => salonTime.format(new Date(start)))
    return starts.filter((start) => start.startsWith(date)).map((start) => start.slice(11))
}

const freeDates = async (search: string) => [
    ...new Set((await freeTimes(search)).map((start) => start.slice(0, 10))),
]

beforeEach(() => vi.setSystemTime(`${monday}T12:00Z`))

afterEach(async () => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
    await clearCalendar()
})

afterAll(() => vi.useRealTimers())

describe('opening hours', () => {
    it('offers a start every 30 minutes, as long as the visit ends by closing time', async () => {
        const bothServices = '?styling=strengthening&pedicure=soles'
        expect(await freeHours(friday, removal)).toEqual(everyHalfHour(opens, closes - 0.5))
        expect(await freeHours(friday, refill)).toEqual(wholeDay)
        expect(await freeHours(friday, bothServices)).toEqual(everyHalfHour(opens, closes - 5))
    })

    it('offers every open day of the next 8 weeks and no other', async () => {
        const isOpen = (date: string) =>
            new Date(date)
                .toLocaleDateString('en', { weekday: 'long', timeZone: 'UTC' })
                .toLowerCase() in weeklyHours
        const nextDays = Array.from({ length: 56 }, (_, index) => dateAfter(monday, index + 1))

        expect(await freeDates(refill)).toEqual(nextDays.filter(isOpen))
    })

    it.each(['America/Los_Angeles', 'Pacific/Auckland'])(
        'does not depend on a server in %s',
        async (timeZone) => {
            vi.stubEnv('TZ', timeZone)
            expect(await freeHours(friday, refill)).toEqual(wholeDay)
        },
    )
})

describe('booking window', () => {
    it('closes 24 hours before the start', async () => {
        const thursday = dateAfter(friday, -1)
        vi.setSystemTime(`${thursday}T09:00Z`)
        expect((await freeHours(friday, refill))[0]).toBe('10:00')

        vi.setSystemTime(`${thursday}T09:00:00.001Z`)
        expect((await freeHours(friday, refill))[0]).toBe('10:30')
    })

    it('opens a whole day at salon midnight, 8 weeks before', async () => {
        const opening = dateAfter(friday, 56)
        vi.setSystemTime(`${dateAfter(friday, -1)}T22:59:59Z`)
        expect(await freeHours(opening, refill)).toEqual([])

        vi.setSystemTime(`${dateAfter(friday, -1)}T23:00Z`)
        expect(await freeHours(opening, refill)).toEqual(wholeDay)
    })
})

describe('clock changes', () => {
    it.each([
        ['summer', springChange, 1, 2],
        ['winter', autumnChange, 2, 1],
    ])('keeps the salon hours when %s time begins', async (_, sunday, hoursBefore, hoursAfter) => {
        const fridayBefore = dateAfter(sunday, -2)
        const fridayAfter = dateAfter(sunday, 5)
        vi.setSystemTime(`${dateAfter(sunday, -6)}T12:00Z`)
        const starts = await freeTimes(refill)
        const firstStartOn = (date: string) => starts.find((start) => start.startsWith(date))

        expect(firstStartOn(fridayBefore)).toBe(
            `${fridayBefore}T${clockTime(opens - hoursBefore)}:00.000Z`,
        )
        expect(firstStartOn(fridayAfter)).toBe(
            `${fridayAfter}T${clockTime(opens - hoursAfter)}:00.000Z`,
        )
        expect(await freeHours(fridayBefore, refill)).toEqual(wholeDay)
        expect(await freeHours(fridayAfter, refill)).toEqual(wholeDay)
    })
})

describe('calendar', () => {
    it('offers only the gaps that fit the whole visit', async () => {
        await fillCalendar(
            [`${friday} 10:30`, `${friday} 13:00`, 'requested'],
            [`${friday} 13:00`, `${friday} 15:00`, 'blocked'],
            [`${friday} 17:00`, `${friday} ${clockTime(closes)}`, 'confirmed'],
        )
        expect(await freeHours(friday, refill)).toEqual(everyHalfHour(opens, 8))
        expect(await freeHours(friday, removal)).toEqual([
            ...everyHalfHour(opens, 10),
            ...everyHalfHour(15, 16.5),
        ])
    })

    it('leaves out a full day and a day blocked past its opening hours', async () => {
        await fillCalendar(
            [`${friday} ${clockTime(opens)}`, `${friday} ${clockTime(closes)}`, 'blocked'],
            [`${saturday} 00:00`, `${dateAfter(saturday, 1)} 00:00`, 'blocked'],
        )
        const dates = await freeDates(removal)
        expect(dates).not.toContain(friday)
        expect(dates).not.toContain(saturday)
        expect(dates).toContain(dateAfter(friday, 7))
    })

    it('offers the time of declined, expired and cancelled visits', async () => {
        const visit = [`${friday} ${clockTime(opens)}`, `${friday} ${clockTime(closes)}`] as const
        await fillCalendar([...visit, 'declined'], [...visit, 'expired'], [...visit, 'cancelled'])
        expect(await freeHours(friday, refill)).toEqual(wholeDay)
    })

    it('refuses overlapping entries', async () => {
        await fillCalendar([`${friday} 10:00`, `${friday} 12:30`, 'requested'])
        for (const status of ['requested', 'confirmed', 'blocked']) {
            await expect(
                fillCalendar([`${friday} 12:00`, `${friday} 13:00`, status]),
            ).rejects.toMatchObject({
                stdout: expect.stringContaining('calendar_entries_no_overlap'),
            })
        }
    })

    it('answers with nothing but start times', async () => {
        await fillCalendar([`${friday} 10:00`, `${friday} 12:30`, 'blocked'])
        const response = await getFreeTimes(refill)
        const answer: Answer = await response.json()

        expect(response.headers.get('cache-control')).toBe('no-store')
        expect(Object.keys(answer)).toEqual(['starts'])
        for (const start of answer.starts) {
            expect(start).toMatch(/^\d{4}-\d\d-\d\dT\d\d:[03]0:00\.000Z$/)
        }
    })
})

it.each([
    '',
    '?styling=acrylic',
    '?styling=refill',
    '?aura=true',
    '?repair=21',
    '?styling=strengthening&removal=true',
    '?styling=strengthening&minutes=30',
    '?styling=strengthening&styling=refill',
    '?styling=%E0%A4%A',
])('refuses the wrong choice "%s"', async (search) => {
    const response = await getFreeTimes(search)
    expect(response.status).toBe(400)
    expect(await response.text()).toBe('')
})

describe('without a working database', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        vi.stubEnv('SUPABASE_SECRET_KEY', 'sb_secret_test')
    })

    const expectUnavailable = async () => {
        const response = await getFreeTimes(refill)
        expect(response.status).toBe(503)
        expect(response.headers.get('cache-control')).toBe('no-store')
        expect(await response.text()).toBe('')
    }

    it('reports a refused connection without details', async () => {
        vi.stubEnv('SUPABASE_URL', 'http://127.0.0.1:1')
        await expectUnavailable()
    })

    it('stops waiting for a database that never answers', async () => {
        const silentServer = createServer(() => {})
        await new Promise<void>((resolve) => silentServer.listen(0, resolve))
        onTestFinished(() => void silentServer.close())
        const { port } = silentServer.address() as AddressInfo
        vi.stubEnv('SUPABASE_URL', `http://127.0.0.1:${port}`)
        await expectUnavailable()
    })
})
