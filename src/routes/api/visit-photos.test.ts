import { randomBytes, randomInt } from 'node:crypto'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    panelClientRemovalsPath,
    panelClientsPath,
    panelVisitsPath,
    visitPhotosPath,
    visitRequestPath,
} from '../../data/links.ts'
import type { PanelCalendar } from '../../lib/panelCalendar.ts'
import type { KnownClient } from '../../lib/panelRules.ts'
import { finishBackgroundWork } from '../../test/backgroundWork.ts'
import { query, removeEntries } from '../../test/localDatabase.ts'
import {
    askForLinks,
    jpeg,
    removePhotos,
    storedFiles,
    upload,
    uploadPhotos,
} from '../../test/photos.ts'
import {
    browser,
    newAddress,
    removeClients,
    signedInBrowser,
    type Browser,
} from '../../test/serverBrowser.ts'

vi.mock('../../lib/visitEmails.server', () => ({ sendVisitEmails: () => {} }))

const hourMs = 60 * 60 * 1000
const dayMs = 24 * hourMs

// A random far year keeps test runs that share the database out of each other's way.
let year = randomInt(2100, 8900)
let friday: number
let klaudia: Browser
let ania: Browser
let berta: Browser
let addresses: string[]

type Answer = { id?: string; problem?: string; visit?: object }

async function answerOf(response: Response) {
    const answer: Answer = await response.json()
    return { status: response.status, ...answer }
}

const requestFor = (photos: unknown, hour = 10) => ({
    key: randomBytes(16).toString('hex'),
    selection: { styling: 'refill', length: 'M' },
    start: new Date(friday + (hour - 1) * hourMs).toISOString(),
    details: { name: 'Ania Testowa', phone: '512 345 678', message: '' },
    photos,
    language: 'pl',
})

const send = async (body: object, client = ania) =>
    answerOf(await client.post(visitRequestPath, body))

async function shownPhotos() {
    const { visits }: PanelCalendar = await (await klaudia.get(panelVisitsPath)).json()
    return visits.filter(({ email }) => addresses.includes(email!)).map(({ photos }) => photos)
}

const open = (id: string, client: Browser) => client.get(`${visitPhotosPath}/${id}`)

beforeAll(async () => {
    const people = await Promise.all([signedInBrowser(), signedInBrowser(), signedInBrowser()])
    ;[klaudia, ania, berta] = people.map(({ client }) => client)
    addresses = people.map(({ email }) => email)
    vi.stubEnv('PANEL_EMAILS', addresses[0])
})

beforeEach(() => {
    year += 1
    const january10 = Date.UTC(year, 0, 10)
    friday = january10 + ((5 - new Date(january10).getUTCDay() + 7) % 7) * dayMs
    vi.setSystemTime(friday - 4 * dayMs)
})

afterEach(async () => {
    vi.restoreAllMocks()
    await removePhotos(addresses)
})

afterAll(async () => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
    const emails = addresses.map((address) => `'${address}'`).join()
    await removeEntries(`
        id in (
            select entry_id from visits
            join clients on clients.id = visits.client_id
            where email in (${emails})
        )`)
    await removeClients()
})

describe('uploading', () => {
    it('refuses other files, photos that are too big and a second file', async () => {
        const { links } = await askForLinks(ania, 1)
        const refusalOf = async (response: Response) =>
            ((await response.json()) as { code: string }).code

        expect(await refusalOf(await upload(links![0], jpeg, 'image/png'))).toBe('InvalidMimeType')
        const tooBig = new Uint8Array(2 * 1024 * 1024 + 1)
        expect(await refusalOf(await upload(links![0], tooBig))).toBe('EntityTooLarge')
        expect((await upload(links![0])).ok).toBe(true)
        expect(await refusalOf(await upload(links![0]))).toBe('KeyAlreadyExists')
    })

    it.each([0, 4, 1.5, '2', undefined])('gives no links for %j photos', async (count) => {
        expect(await askForLinks(ania, count)).toEqual({ status: 400, problem: 'invalidRequest' })
    })

    it('needs a session and an open booking', async () => {
        expect(await askForLinks(browser(), 1)).toEqual({ status: 401, problem: 'signedOut' })
        vi.stubEnv('DEV', false)
        expect(await askForLinks(ania, 1)).toEqual({ status: 403, problem: 'notOpen' })
        vi.stubEnv('DEV', true)
    })

    it('stops a client who keeps asking for links without sending a request', async () => {
        await query(`
            insert into visit_photos (id, account_id, added_at)
            select gen_random_uuid(), id, now() from auth.users, generate_series(1, 28)
            where email = '${addresses[1]}'
            returning id`)
        const answers = await Promise.all([askForLinks(ania, 2), askForLinks(ania, 2)])
        expect(answers.map(({ status }) => status).sort()).toEqual([200, 409])
        expect(await askForLinks(berta, 1)).toMatchObject({ status: 200 })
    })
})

describe('a request with photos', () => {
    it('shows them in the panel in the order of the client', async () => {
        const [first, second, third] = await uploadPhotos(ania, 3)
        const photos = [third, first, second]
        expect(await send(requestFor(photos))).toMatchObject({ status: 200 })
        expect(await shownPhotos()).toEqual([photos])
    })

    it('is refused with more than three, repeated or invalid ones', async () => {
        const [one, ...others] = [
            ...(await uploadPhotos(ania, 3)),
            ...(await uploadPhotos(ania, 1)),
        ]
        for (const photos of [[one, ...others], [one, one], ['mine'], one]) {
            expect(await send(requestFor(photos))).toEqual({
                status: 400,
                problem: 'invalidRequest',
            })
        }
    })

    it('is refused as a whole with photos of another client or of another request', async () => {
        const [own, used] = await uploadPhotos(ania, 2)
        const [foreign] = await uploadPhotos(berta, 1)
        const missing = { status: 409, problem: 'photosMissing' }
        expect(await send(requestFor([own, foreign]))).toEqual(missing)
        expect(await shownPhotos()).toEqual([])

        await send(requestFor([used]))
        expect(await send(requestFor([own, used], 14))).toEqual(missing)
        expect(await shownPhotos()).toEqual([[used]])
    })

    it('is refused while the file of a photo is missing', async () => {
        const { links } = await askForLinks(ania, 1)
        const request = requestFor([links![0].id])
        expect(await send(request)).toEqual({ status: 409, problem: 'photosMissing' })
        await upload(links![0])
        expect(await send(request)).toMatchObject({ status: 200 })
    })

    it('can be repeated, and replaced with other photos after a lost answer', async () => {
        const [kept, dropped, added] = await uploadPhotos(ania, 3)
        const request = requestFor([kept, dropped])
        const first = await send(request)
        expect(await send(request)).toEqual(first)
        expect(await shownPhotos()).toEqual([[kept, dropped]])

        await send({ ...request, photos: [added, kept] })
        expect(await shownPhotos()).toEqual([[added, kept]])

        const gone = '00000000-0000-4000-8000-000000000000'
        expect(await send({ ...request, photos: [gone] })).toMatchObject({ status: 409 })
        expect(await shownPhotos()).toEqual([[added, kept]])
    })
})

describe('a photo', () => {
    it('opens only for its client and the panel, through a link that expires soon', async () => {
        const [id] = await uploadPhotos(ania, 1)
        for (const client of [ania, klaudia]) {
            const response = await open(id, client)
            expect(response.status).toBe(302)
            expect(response.headers.get('cache-control')).toBe('private, no-store')

            const link = new URL(response.headers.get('location')!)
            const token = link.searchParams.get('token')!.split('.')[1]
            const { iat, exp } = JSON.parse(Buffer.from(token, 'base64url').toString())
            expect(exp - iat).toBe(60)

            const file = await fetch(link)
            expect(file.headers.get('content-type')).toBe('image/jpeg')
            expect(new Uint8Array(await file.arrayBuffer())).toEqual(jpeg)
        }
        expect((await open(id, berta)).status).toBe(404)
        expect((await open(id, browser())).status).toBe(401)
        expect((await open('nonsense', klaudia)).status).toBe(404)
    })

    it('is not public', async () => {
        const [id] = await uploadPhotos(ania, 1)
        const storage = `${process.env.SUPABASE_URL}/storage/v1/object`
        for (const path of ['public/visit-photos', 'visit-photos']) {
            expect((await fetch(`${storage}/${path}/${id}`)).ok).toBe(false)
        }
        expect(
            await query(`
                select
                    has_table_privilege('anon', 'visit_photos', 'select, insert, update, delete') as anon,
                    has_table_privilege(
                        'authenticated', 'visit_photos', 'select, insert, update, delete'
                    ) as authenticated`),
        ).toEqual([{ anon: false, authenticated: false }])
    })

    it('is removed with the data of its client', async () => {
        const email = newAddress()
        const { client } = await signedInBrowser(email)
        const photos = await uploadPhotos(client, 2)
        await send(requestFor([photos[0]]), client)
        expect(await storedFiles(photos)).toHaveLength(2)

        vi.setSystemTime(friday + dayMs)
        const found = await klaudia.post(panelClientsPath, { email })
        const { clients }: { clients: KnownClient[] } = await found.json()
        const removal = await klaudia.post(panelClientRemovalsPath, { id: clients[0].id })
        expect(removal.status).toBe(200)
        await finishBackgroundWork()
        expect(await storedFiles(photos)).toEqual([])
        await removeEntries(`starts_at between '${year}-01-01' and '${year}-12-31'`)
    })
})
