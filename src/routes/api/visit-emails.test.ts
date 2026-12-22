import { randomBytes, randomInt } from 'node:crypto'
import { JSDOM } from 'jsdom'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { panelVisitsPath, siteUrl, visitRequestPath } from '../../data/links.ts'
import type { Email } from '../../lib/email.server.ts'
import type { VisitAnswer } from '../../lib/visitRules.ts'
import { finishBackgroundWork } from '../../test/backgroundWork.ts'
import { query } from '../../test/localDatabase.ts'
import { removeClients, signedInBrowser, type Browser } from '../../test/serverBrowser.ts'

const mail = vi.hoisted(() => ({ sent: [] as Email[], works: true }))
const rules = vi.hoisted(() => ({ needConfirmation: true }))

vi.mock('../../lib/email.server', () => ({
    sendEmail: async (email: Email) => {
        if (mail.works) mail.sent.push(email)
        return mail.works ? 'sent' : 'failed'
    },
}))

vi.mock('../../lib/visitRules.ts', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../../lib/visitRules.ts')>()),
    get requestsNeedConfirmation() {
        return rules.needConfirmation
    },
}))

const hourMs = 60 * 60 * 1000
const dayMs = 24 * hourMs
const details = { name: 'Ania Testowa', phone: '+48 512 345 678', message: 'Proszę o róż.' }

// A random far year keeps test runs that share the database out of each other's way.
let year = randomInt(2100, 8900)
let friday: number
let klaudia: Browser
let ania: Browser
let klaudiaEmail: string
let aniaEmail: string

const ownVisits = () => `
    select entry_id from visits
    where client_id = (select id from auth.users where email = '${aniaEmail}')`

// In winter the salon is an hour ahead of UTC.
const tenOnFriday = () => new Date(friday + 9 * hourMs).toISOString()

const newRequest = (changes: object = {}) => ({
    key: randomBytes(16).toString('hex'),
    selection: { styling: 'refill', length: 'M', simple: 3 },
    start: tenOnFriday(),
    details,
    language: 'pl',
    ...changes,
})

async function send(body: object) {
    const response = await ania.post(visitRequestPath, body)
    const answer: VisitAnswer = await response.json()
    await finishBackgroundWork()
    return { status: response.status, ...answer }
}

async function answer(body: object) {
    const [{ id }] = await query<{ id: number }>(
        `select max(entry_id) as id from visits where entry_id in (${ownVisits()})`,
    )
    const response = await klaudia.post(panelVisitsPath, { id, ...body })
    await finishBackgroundWork()
    return response.status
}

function takeEmails() {
    const emails = mail.sent.splice(0)
    const to = (address: string) => emails.filter((email) => email.to.includes(address))
    return { client: to(aniaEmail), salon: to(klaudiaEmail), count: emails.length }
}

const recorded = () =>
    query<{ kind: string; sent: boolean; waiting: boolean }>(`
        select kind, sent_at is not null as sent, claimed_at is null as waiting
        from visit_emails
        where entry_id in (${ownVisits()})
        order by kind`)

beforeAll(async () => {
    const [panel, client] = await Promise.all([signedInBrowser(), signedInBrowser()])
    klaudia = panel.client
    klaudiaEmail = panel.email
    ania = client.client
    aniaEmail = client.email
    vi.stubEnv('PANEL_EMAILS', klaudiaEmail)
})

beforeEach(() => {
    year += 1
    const january10 = Date.UTC(year, 0, 10)
    friday = january10 + ((5 - new Date(january10).getUTCDay() + 7) % 7) * dayMs
    vi.setSystemTime(friday - 4 * dayMs)
})

const removeVisits = () =>
    query(`delete from calendar_entries where id in (${ownVisits()}) returning id`)

afterEach(async () => {
    await removeVisits()
    Object.assign(mail, { sent: [], works: true })
    rules.needConfirmation = true
})

afterAll(async () => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
    await removeClients()
})

describe('a new request', () => {
    it('tells the client it was received and gives Klaudia every detail', async () => {
        const { visit } = await send(newRequest())
        expect(visit).toBeDefined()

        const { client, salon, count } = takeEmails()
        expect(count).toBe(2)
        const [received] = client
        const [forKlaudia] = salon
        expect(received.subject).toMatch(/^Prośba o wizytę: piątek, .*10:00$/)
        expect(forKlaudia.subject).toMatch(/^Nowa prośba o wizytę: piątek, .*10:00$/)
        for (const { text } of [received, forKlaudia]) {
            expect(text).toMatch(/Termin: piątek, .*10:00/)
            expect(text).toContain('Uzupełnienie, korekta żelowa, M')
            expect(text).toContain('Proste × 3')
            expect(text).toContain('Armii Krajowej 96, 59-900 Zgorzelec')
            expect(text).toMatch(/147,50\szł/)
            expect(text).toMatch(/2\sgodz\.\s30\smin/)
        }
        expect(received.text).toContain('odwołać')
        expect(received.text).toContain('https://wa.me/')
        for (const detail of [...Object.values(details), aniaEmail, `${siteUrl}/admin`]) {
            expect(forKlaudia.text).toContain(detail)
        }
    })

    it('writes to a German client in German and to Klaudia in Polish', async () => {
        await send(newRequest({ language: 'de' }))
        const { client, salon } = takeEmails()
        expect(client[0].subject).toMatch(/^Terminanfrage: Freitag, .*10:00$/)
        expect(client[0].html).toContain('<html lang="de">')
        expect(salon[0].text).toContain('Język: niemiecki')
    })

    it('that needs no confirmation is confirmed to the client at once', async () => {
        rules.needConfirmation = false
        await send(newRequest())
        const { client, salon, count } = takeEmails()
        expect(count).toBe(2)
        expect(client[0].subject).toContain('Wizyta potwierdzona')
        expect(salon[0].subject).toMatch(/^Nowa wizyta:/)
    })

    it('sends its emails once, however often the request arrives', async () => {
        const request = newRequest()
        await Promise.all([send(request), send(request), send(request)])
        await send(request)
        expect(takeEmails().count).toBe(2)
    })
})

describe('an answer', () => {
    it('confirms the visit with the length Klaudia chose', async () => {
        await send(newRequest())
        takeEmails()
        expect(await answer({ answer: 'confirm', minutes: 180 })).toBe(200)
        expect(await answer({ answer: 'confirm', minutes: 180 })).toBe(409)

        const { client, count } = takeEmails()
        expect(count).toBe(1)
        expect(client[0].subject).toContain('Wizyta potwierdzona')
        expect(client[0].text).toMatch(/3\sgodz\./)
    })

    it('declines it with the message from Klaudia', async () => {
        await send(newRequest())
        takeEmails()
        expect(await answer({ answer: 'decline', message: 'Mam urlop.\nPrzepraszam!' })).toBe(200)

        const { client, count } = takeEmails()
        expect(count).toBe(1)
        expect(client[0].text).toContain('> Mam urlop.\n> Przepraszam!')
        expect(client[0].text).toContain('https://wa.me/')
    })
})

describe('when sending fails', () => {
    beforeEach(() => {
        mail.works = false
    })

    it('keeps the booking and the emails, and sends them when the request is repeated', async () => {
        const request = newRequest()
        expect((await send(request)).status).toBe(200)
        expect(await recorded()).toEqual([
            { kind: 'newRequest', sent: false, waiting: true },
            { kind: 'received', sent: false, waiting: true },
        ])

        mail.works = true
        await send(request)
        expect(takeEmails().count).toBe(2)
        expect((await recorded()).every(({ sent }) => sent)).toBe(true)
    })

    it('never tells a client to wait after the answer', async () => {
        await send(newRequest())
        mail.works = true
        await answer({ answer: 'confirm', minutes: 150 })
        const { client } = takeEmails()
        expect(client.map(({ subject }) => subject)).toEqual([
            expect.stringContaining('Wizyta potwierdzona'),
        ])
    })

    it('never presents a declined request to Klaudia as a new visit', async () => {
        await send(newRequest())
        mail.works = true
        await answer({ answer: 'decline', message: '' })
        const { salon } = takeEmails()
        expect(salon.map(({ subject }) => subject)).toEqual([
            expect.stringMatching(/^Nieaktualna prośba o wizytę:/),
        ])
    })

    it('never asks Klaudia to answer a request that has expired', async () => {
        const request = newRequest()
        await send(request)
        mail.works = true
        vi.setSystemTime(Date.now() + dayMs)
        await send(request)
        const { salon } = takeEmails()
        expect(salon[0].subject).toMatch(/^Nieaktualna prośba o wizytę:/)
        expect(salon[0].text).not.toContain('czeka na odpowiedź')
    })
})

it('shows what a client wrote only as text', async () => {
    const name = `<img src=x onerror=alert(1)> "Ania" &amp; 'x'`
    const message = '</blockquote><a href="https://evil.test">Otwórz panel</a>\nTelefon: 000'
    await send(newRequest({ details: { ...details, name, message } }))

    const { client, salon, count } = takeEmails()
    expect(count).toBe(2)
    expect(client[0].to).toEqual([aniaEmail])
    expect(salon[0].to).toEqual([klaudiaEmail])
    expect(salon[0].subject).not.toContain('Ania')

    const { document } = new JSDOM(salon[0].html).window
    expect([...document.images].map(({ src }) => src)).toEqual([`${siteUrl}/email/logo.png`])
    expect([...document.links].map(({ href }) => href)).toEqual([`${siteUrl}/admin`])
    expect(document.querySelector('blockquote')!.textContent).toBe(message)
    expect(document.body.textContent).toContain(name)
    expect(salon[0].text).toContain('\n> Telefon: 000')
})
