import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    panelVisitsPath,
    sessionPath,
    signInCodePath,
    signInPath,
    signOutPath,
} from '../data/links.ts'
import { chooseLanguage } from '../i18n/chosenLanguage.ts'
import type { PanelVisit } from '../lib/panelRules.ts'
import { renderAt } from '../test/renderAt.tsx'

const email = 'ania@example.com'
const empty = (status: number) => () => new Response(null, { status })
const signedIn = () => Response.json({ email })

const listOf =
    (...visits: PanelVisit[]) =>
    () =>
        Response.json({ visits })

const ania: PanelVisit = {
    id: 1,
    status: 'requested',
    start: '2027-01-29T07:00:00+00:00',
    expiresAt: '2027-01-26T15:30:00+00:00',
    items: [{ id: 'refill', count: 1, price: 140, length: 'M' }],
    price: 140,
    minutes: 150,
    name: 'Ania',
    phone: '+49 (0)1512 3456789',
    message: 'Proszę o róż.',
    language: 'pl',
    inBooksy: false,
}
const berta: PanelVisit = {
    ...ania,
    id: 2,
    start: '2027-01-30T11:00:00+00:00',
    expiresAt: '2027-01-25T12:40:00+00:00',
    name: 'Berta',
}

const answers = new Map<string, () => Response>()
const answer = vi.fn<(body: unknown) => Response>()
const heading = (name: string) => screen.findByRole('heading', { level: 1, name })
const field = (name: string) => screen.findByRole('textbox', { name })

beforeEach(() => {
    answers
        .set(sessionPath, () => Response.json({ email: null }))
        .set(signInCodePath, empty(204))
        .set(signInPath, signedIn)
        .set(signOutPath, empty(204))
        .set(panelVisitsPath, listOf())
    answer.mockReset().mockImplementation(() => Response.json({}))
    vi.setSystemTime('2027-01-25T12:00Z')
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (path, init) =>
        path === panelVisitsPath && init?.method === 'POST'
            ? answer(JSON.parse(String(init.body)))
            : answers.get(String(path))!(),
    )
})

afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
})

it('opens after signing in and closes after signing out', async () => {
    await renderAt('/admin')
    await userEvent.type(await field('Adres e-mail'), `${email}{Enter}`)
    expect(await heading('Logowanie')).toBeVisible()
    await userEvent.type(await field('Kod potwierdzający'), '12345678')
    await userEvent.click(screen.getByRole('button', { name: 'Zaloguj się' }))
    expect(await heading('Witaj Klaudia')).toBeVisible()
    expect(screen.getByRole('main')).toHaveFocus()
    expect(screen.getByRole('banner')).toHaveTextContent(`Zalogowano jako ${email}`)
    expect(screen.queryByRole('textbox')).toBeNull()

    await userEvent.click(screen.getByRole('button', { name: 'Wyloguj się' }))
    expect(await heading('Logowanie')).toBeVisible()
    expect(await field('Adres e-mail')).toHaveFocus()
})

it('stays open and says so when signing out fails', async () => {
    answers
        .set(sessionPath, signedIn)
        .set(signOutPath, () => Response.json({ problem: 'unavailable' }, { status: 503 }))
    await renderAt('/admin')
    await userEvent.click(await screen.findByRole('button', { name: 'Wyloguj się' }))
    expect(await screen.findByText(/^Coś poszło nie tak/)).toBeVisible()
    expect(screen.getByText(email)).toBeVisible()
})

it.each([
    [403, 'Ten adres nie ma dostępu do panelu.'],
    [503, 'Nie udało się wczytać panelu. Odśwież stronę.'],
])('stays closed after the answer %i', async (status, message) => {
    answers.set(sessionPath, signedIn).set(panelVisitsPath, empty(status))
    await renderAt('/admin')

    expect(await screen.findByText(message)).toBeVisible()
    expect(await heading('Logowanie')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Wyloguj się' })).toBeVisible()
})

it('asks to sign in again when the session has ended', async () => {
    answers.set(sessionPath, signedIn).set(panelVisitsPath, empty(401))
    await renderAt('/admin')
    expect(await screen.findByText('Sesja wygasła. Zaloguj się ponownie.')).toBeVisible()
    expect(await field('Adres e-mail')).toHaveFocus()
})

it('stays Polish after German was chosen', async () => {
    chooseLanguage('de')
    await renderAt('/admin')
    expect(await field('Adres e-mail')).toBeVisible()
    expect(document.documentElement).toHaveAttribute('lang', 'pl')
})

describe('requests', () => {
    const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))
    const openTab = async (name: string) => {
        await userEvent.click(await screen.findByRole('tab', { name }))
        return screen.getByRole('tabpanel')
    }
    const cards = () =>
        [...document.querySelectorAll('details')].filter((card) =>
            card.textContent.includes('Czas na odpowiedź'),
        )

    async function openRequest(...visits: PanelVisit[]) {
        answers.set(sessionPath, signedIn).set(panelVisitsPath, listOf(...visits))
        await renderAt('/admin')
        await heading('Witaj Klaudia')
        await userEvent.click(cards()[0].querySelector('summary')!)
    }

    it('come first by the time left, and show what is needed to answer', async () => {
        await openRequest(ania, berta)
        expect(cards().map((card) => card.querySelector('summary')!.textContent)).toEqual([
            expect.stringMatching(/^Bertasobota, 30 stycznia, 12:00–14:30.*: 40 min$/),
            expect.stringMatching(/^Aniapiątek, 29 stycznia, 8:00–10:30.*: 27 godz\.$/),
        ])

        const card = within(cards()[0])
        expect(card.getByText('Uzupełnienie, korekta żelowa, M')).toBeVisible()
        expect(card.getByText('Proszę o róż.')).toBeVisible()
        expect(card.getByRole('link', { name: berta.phone! })).toHaveAttribute(
            'href',
            'tel:+4915123456789',
        )
    })

    it('can be confirmed with another length, with a reminder about Booksy', async () => {
        await openRequest(ania)
        await press('Dłużej o 30 minut')
        answers.set(
            panelVisitsPath,
            listOf({ ...ania, status: 'confirmed', minutes: 180, expiresAt: null }),
        )
        await press('Potwierdź wizytę')

        expect(await screen.findByText(/^Wizyta potwierdzona/)).toBeVisible()
        expect(screen.getByRole('group', { name: 'Powiadomienia' })).toHaveFocus()
        expect(answer.mock.calls).toEqual([[{ id: 1, answer: 'confirm', minutes: 180 }]])
        expect(await screen.findByText('Nie ma nowych próśb.')).toBeVisible()

        await press('Pokaż listę')
        expect(screen.getByRole('tab', { name: 'Zablokuj w Booksy\u00a0(1)' })).toHaveFocus()
        expect(screen.getByRole('tabpanel')).toHaveTextContent(
            'Aniapiątek, 29 stycznia, 8:00–11:00',
        )
    })

    it('say from when a longer visit would be in the way of another', async () => {
        answer.mockImplementation(() =>
            Response.json(
                { problem: 'timeTaken', takenFrom: '2027-01-29T09:30:00+00:00' },
                { status: 409 },
            ),
        )
        await openRequest(ania)
        await press('Dłużej o 30 minut')
        await press('Potwierdź wizytę')
        expect(await screen.findByText(/^Od 10:30 termin jest już zajęty/)).toBeVisible()

        await press('Krócej o 30 minut')
        expect(screen.queryByText(/termin jest już zajęty/)).toBeNull()
        expect(screen.getByRole('button', { name: 'Potwierdź wizytę' })).toBeEnabled()
    })

    it('can be declined with a message, which survives a failure', async () => {
        answer.mockImplementationOnce(() =>
            Response.json({ problem: 'unavailable' }, { status: 503 }),
        )
        await openRequest(ania)
        await press('Odrzuć')
        await userEvent.type(
            await field('Wiadomość do klientki (opcjonalnie, do 500 znaków)'),
            'Urlop',
        )
        await press('Odrzuć prośbę')
        expect(await screen.findByText(/^Nie wiadomo, czy odpowiedź się zapisała/)).toBeVisible()

        await press('Odrzuć prośbę')
        expect(await screen.findByText(/^Prośba odrzucona/)).toBeVisible()
        expect(answer).toHaveBeenLastCalledWith({ id: 1, answer: 'decline', message: 'Urlop' })
    })

    it('still remind about Booksy when they were confirmed but the answer got lost', async () => {
        await openRequest(ania)
        answer.mockImplementation(() => {
            answers.set(panelVisitsPath, listOf({ ...ania, status: 'confirmed', expiresAt: null }))
            throw new TypeError()
        })
        await press('Potwierdź wizytę')
        expect(await openTab('Zablokuj w Booksy\u00a0(1)')).toHaveTextContent(
            'Aniapiątek, 29 stycznia, 8:00–10:30',
        )
    })

    it('stay on the Booksy list until the time is blocked there', async () => {
        answers.set(sessionPath, signedIn)
        answers.set(panelVisitsPath, listOf({ ...ania, status: 'confirmed', expiresAt: null }))
        await renderAt('/admin')
        await openTab('Zablokuj w Booksy\u00a0(1)')

        answer.mockImplementationOnce(() =>
            Response.json({ problem: 'unavailable' }, { status: 503 }),
        )
        await press('Zablokowane')
        expect(await screen.findByText(/^Nie udało się zapisać, że termin/)).toBeVisible()

        await press('Zablokowane')
        expect(await screen.findByText('Wszystkie wizyty są zablokowane w Booksy.')).toBeVisible()
        expect(screen.queryByText(/^Nie udało się zapisać, że termin/)).toBeNull()
        expect(answer).toHaveBeenLastCalledWith({ id: 1, answer: 'blockedInBooksy' })
    })

    it('keep a half-written message while the tabs are switched with the keyboard', async () => {
        await openRequest(ania)
        await press('Odrzuć')
        await userEvent.keyboard('Urlop')
        await userEvent.click(screen.getByRole('tab', { name: 'Do odpowiedzi\u00a0(1)' }))
        await userEvent.keyboard('{ArrowLeft}')
        expect(screen.getByRole('tab', { name: 'Kalendarz' })).toHaveFocus()
        expect(screen.getByRole('tabpanel')).toHaveTextContent('czeka na odpowiedź')
        await userEvent.keyboard('{ArrowRight}')
        expect(screen.getByRole('textbox')).toHaveValue('Urlop')
    })

    it('are answered on the page even when the list cannot be loaded again', async () => {
        await openRequest(ania)
        answers.set(panelVisitsPath, empty(503))
        await press('Potwierdź wizytę')
        expect(await screen.findByText(/^Nie udało się wczytać panelu/)).toBeVisible()
        expect(screen.getByRole('tab', { name: 'Zablokuj w Booksy\u00a0(1)' })).toBeVisible()
        expect(cards()).toEqual([])
    })

    it('stay on the page when they cannot be loaded again', async () => {
        await openRequest(ania)
        answers.set(panelVisitsPath, empty(503))
        document.dispatchEvent(new Event('visibilitychange'))
        expect(await screen.findByText(/^Nie udało się wczytać panelu/)).toBeVisible()
        expect(cards()).toHaveLength(1)
    })

    it('open on their day from the month calendar, even when the day is collapsed', async () => {
        await openRequest(ania, { ...berta, start: ania.start })
        const day = within(await openTab('Kalendarz')).getByRole('heading', {
            name: 'piątek, 29 stycznia',
        })
        await userEvent.click(day)
        expect(day.closest('details')).not.toHaveAttribute('open')

        await userEvent.click(screen.getByRole('tab', { name: 'Do odpowiedzi\u00a0(2)' }))
        await press('piątek, 29 stycznia, wizyty: 2')
        expect(day).toBeVisible()
        expect(day.closest('details')).toHaveAttribute('open')
        expect(day.closest('summary')).toHaveFocus()
    })
})
