import { act, fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    panelBlocksPath,
    panelClientRemovalsPath,
    panelClientsPath,
    panelTourPath,
    panelHoursPath,
    panelVisitChangesPath,
    panelVisitsPath,
    sessionPath,
    signInCodePath,
    signInPath,
    signOutPath,
} from '../data/links.ts'
import { chooseLanguage } from '../i18n/chosenLanguage.ts'
import type { PanelCalendar } from '../lib/panelCalendar.ts'
import type { PanelVisit } from '../lib/panelRules.ts'
import { fakeTurnstile } from '../test/fakeTurnstile.ts'
import { renderAt } from '../test/renderAt.tsx'

const now = '2027-01-25T12:00Z'
const email = 'ania@example.com'
const empty = (status: number) => () => new Response(null, { status })
const signedIn = () => Response.json({ email })

const listOf =
    (...visits: PanelVisit[]) =>
    () =>
        Response.json({ visits, blocks: [], changedDays: [] })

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
    email: 'ania@example.com',
    message: 'Proszę o róż.',
    photos: [],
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
const emailLabel = 'Adres e-mail (opcjonalnie)'
const field = (name: string) => screen.findByRole('textbox', { name })

beforeEach(() => {
    fakeTurnstile()
    answers
        .set(sessionPath, () => Response.json({ email: null }))
        .set(signInCodePath, empty(204))
        .set(signInPath, signedIn)
        .set(signOutPath, empty(204))
        .set(panelVisitsPath, listOf())
    answer.mockReset().mockImplementation(() => Response.json({}))
    vi.setSystemTime(now)
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (path, init) =>
        String(path).startsWith('/api/panel/') && init?.method === 'POST'
            ? answer(JSON.parse(String(init.body ?? null)))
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

it('leads from the menu to the month', async () => {
    answers.set(sessionPath, signedIn)
    await renderAt('/admin')
    await heading('Witaj Klaudia')
    await userEvent.click(screen.getByRole('button', { name: 'Kalendarz' }))
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('Kalendarz')
    expect(screen.getByRole('region', { name: 'Miesiąc' })).toHaveFocus()
})

it('closes the menu with Escape and when the focus leaves it', async () => {
    answers.set(sessionPath, signedIn)
    await renderAt('/admin')
    const menu = await screen.findByRole('button', { name: 'Menu' })

    await userEvent.click(menu)
    await userEvent.tab()
    await userEvent.keyboard('{Escape}')
    expect(menu).toHaveAttribute('aria-expanded', 'false')
    expect(menu).toHaveFocus()

    await userEvent.click(menu)
    expect(menu).toHaveAttribute('aria-expanded', 'true')
    act(() => screen.getByRole('main').focus())
    expect(menu).toHaveAttribute('aria-expanded', 'false')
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

describe('the tour', () => {
    const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }))
    const tour = () => screen.queryByRole('dialog')
    const openPanel = async () => {
        vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
        const calendar = { visits: [], blocks: [], changedDays: [], needsTour: true }
        answers.set(sessionPath, signedIn).set(panelVisitsPath, () => Response.json(calendar))
        await renderAt('/admin')
        await screen.findByRole('dialog')
    }
    const pressHighlighted = () => {
        const target = document.querySelector('[data-highlighted]')
        expect(target).toBeVisible()
        return userEvent.click(target!)
    }

    it('leads through an example visit and sends nothing until it is finished', async () => {
        await openPanel()
        while (!screen.queryByRole('button', { name: 'Gotowe' })) {
            const step = tour()!.textContent
            if (screen.queryByRole('button', { name: 'Dalej' })) await press('Dalej')
            else await pressHighlighted()
            expect(tour()!.textContent).not.toBe(step)
        }
        expect(answer).not.toHaveBeenCalled()

        await press('Gotowe')
        expect(tour()).toBeNull()
        expect(screen.queryByText(/przykład/)).toBeNull()
        expect(answer).toHaveBeenCalledOnce()
        expect(fetch).toHaveBeenCalledWith(panelTourPath, expect.anything())
    })

    it('goes back through every step and forward again', async () => {
        await openPanel()
        const title = () => within(tour()!).getByRole('heading').textContent
        const forward = async () => {
            const titles = [title()]
            while (!screen.queryByRole('button', { name: 'Gotowe' })) {
                if (screen.queryByRole('button', { name: 'Dalej' })) await press('Dalej')
                else await pressHighlighted()
                titles.push(title())
            }
            return titles
        }

        const titles = await forward()
        for (const earlier of titles.slice(0, -1).reverse()) {
            await press('Wstecz')
            expect(title()).toBe(earlier)
            if (earlier !== titles[0]) {
                expect(document.querySelector('[data-highlighted]')).toBeVisible()
            }
        }
        expect(screen.queryByRole('button', { name: 'Wstecz' })).toBeNull()
        expect(await forward()).toEqual(titles)
        expect(answer).not.toHaveBeenCalled()
    })

    it('ignores every control except the highlighted one', async () => {
        await openPanel()
        await press('Dalej')
        const step = tour()!.textContent
        await press('Dodaj wizytę')
        await userEvent.click(screen.getByRole('tab', { name: 'Kalendarz' }))
        expect(tour()!.textContent).toBe(step)
        expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('Do odpowiedzi')
    })

    it('closed early is not saved as seen', async () => {
        await openPanel()
        await press('Zamknij')
        expect(tour()).toBeNull()
        expect(answer).not.toHaveBeenCalled()
    })

    it('opens again from the header', async () => {
        await openPanel()
        await press('Dalej')
        await press('Zamknij')
        await press('Tutorial')
        expect(tour()).toHaveTextContent('Krok 1 z')
    })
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

    it('shows the photos of the client large, and closes them again', async () => {
        await openRequest({ ...ania, photos: ['photo-1', 'photo-2'] })
        await press('Zdjęcie 2, powiększ')
        const viewer = within(screen.getByRole('dialog'))
        expect(viewer.getByRole('img')).toHaveAttribute('src', '/api/visit-photos/photo-2')

        await press('Zamknij')
        expect(screen.queryByRole('dialog')).toBeNull()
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
        expect(screen.getByRole('button', { name: 'Potwierdź wizytę' })).toHaveAttribute(
            'aria-disabled',
            'false',
        )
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
        const wideScreen = { matches: true, addEventListener() {}, removeEventListener() {} }
        vi.spyOn(globalThis, 'matchMedia').mockReturnValue(wideScreen as unknown as MediaQueryList)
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

describe('the calendar', () => {
    const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))
    const pickDay = (label: string, date: string) =>
        fireEvent.change(screen.getByLabelText(label), { target: { value: date } })
    const choose = (label: string, time: string) =>
        userEvent.selectOptions(screen.getByLabelText(label), time)
    const lastRequest = () => {
        const [path, init] = vi
            .mocked(fetch)
            .mock.calls.findLast(([, options]) => options?.method === 'POST')!
        return { path, body: JSON.parse(String(init!.body)) }
    }

    async function openCalendar(calendar: Partial<PanelCalendar> = {}) {
        const content = { visits: [], blocks: [], changedDays: [], ...calendar }
        answers.set(sessionPath, signedIn).set(panelVisitsPath, () => Response.json(content))
        await renderAt('/admin')
        await userEvent.click(await screen.findByRole('tab', { name: 'Kalendarz' }))
    }

    it('blocks the next open day in salon time, keeping the length when the start moves', async () => {
        await openCalendar()
        await press('Zablokuj dni')
        expect(screen.getByLabelText('Od dnia')).toHaveValue('2027-01-29')
        await choose('Od godziny', '12:15')
        expect(screen.getByLabelText('Do godziny')).toHaveDisplayValue('14:45')
        await userEvent.type(
            await field('Notatka dla Ciebie (opcjonalnie, bez danych klientek)'),
            'Booksy',
        )
        await press('Zablokuj')

        expect(await screen.findByText(/^Czas jest zablokowany/)).toBeVisible()
        expect(lastRequest()).toEqual({
            path: panelBlocksPath,
            body: {
                change: 'save',
                start: '2027-01-29T11:15:00.000Z',
                minutes: 150,
                note: 'Booksy',
            },
        })
    })

    it('blocks from one day to another without a break', async () => {
        await openCalendar()
        await press('Zablokuj dni')
        pickDay('Do dnia', '2027-01-31')
        expect(screen.getByLabelText('Do godziny')).toHaveDisplayValue('22:00')
        await choose('Do godziny', '7:00')
        await press('Zablokuj')
        expect(await screen.findByText(/^Czas jest zablokowany/)).toBeVisible()
        expect(lastRequest().body).toMatchObject({
            start: '2027-01-29T07:00:00.000Z',
            minutes: 47 * 60,
        })
    })

    it('blocks whole days without asking for the hours', async () => {
        const block = { id: 7, start: '2027-01-29T05:00:00Z', minutes: 40 * 60, note: null }
        await openCalendar({ blocks: [block] })
        expect(screen.getByText('Zablokowane 29 stycznia – 30 stycznia')).toBeVisible()
        await press('Zmień blokadę')
        expect(screen.getByLabelText('Od godziny')).toBeDisabled()
        expect(screen.getByLabelText('Do godziny')).toBeDisabled()
        await userEvent.click(screen.getByRole('checkbox', { name: 'Cały dzień' }))
        expect(screen.getByLabelText('Od godziny')).toBeEnabled()

        await userEvent.click(screen.getByRole('checkbox', { name: 'Cały dzień' }))
        pickDay('Do dnia', '2027-01-29')
        await press('Zapisz')
        expect(await screen.findByText(/^Czas jest zablokowany/)).toBeVisible()
        expect(lastRequest().body).toMatchObject({
            start: '2027-01-29T05:00:00.000Z',
            minutes: 16 * 60,
        })
    })

    it('names what is in the way of a block and keeps the form', async () => {
        answer.mockImplementation(() =>
            Response.json(
                {
                    problem: 'timeTaken',
                    inTheWay: [
                        { status: 'requested', name: 'Ania', start: ania.start, minutes: 150 },
                    ],
                },
                { status: 409 },
            ),
        )
        await openCalendar()
        await press('Zablokuj dni')
        await press('Zablokuj')
        expect(
            await screen.findByText('prośba – Ania, piątek, 29 stycznia, 8:00–10:30'),
        ).toBeVisible()

        await choose('Od godziny', '11:00')
        expect(screen.queryByText(/^prośba/)).toBeNull()
    })

    it('changes and removes a block', async () => {
        const block = { id: 7, start: '2027-01-29T09:00:00+00:00', minutes: 45, note: 'Booksy' }
        await openCalendar({ blocks: [block] })
        await userEvent.click(screen.getByText('Booksy'))
        await press('Zmień blokadę')
        expect(screen.getByLabelText('Od godziny')).toHaveDisplayValue('10:00')
        expect(screen.getByLabelText('Do godziny')).toHaveDisplayValue('10:45')
        await choose('Do godziny', '11:30')
        await press('Zapisz')
        expect(await screen.findByText(/^Czas jest zablokowany/)).toBeVisible()
        expect(lastRequest().body).toMatchObject({ id: 7, minutes: 90, note: 'Booksy' })

        await press('Usuń blokadę')
        expect(await screen.findByText(/^Blokada usunięta/)).toBeVisible()
        expect(lastRequest().body).toEqual({ change: 'remove', id: 7 })
    })

    it('warns about the visits of a day before closing it', async () => {
        await openCalendar({ visits: [{ ...ania, status: 'confirmed' }] })
        await press('Zmień godziny')
        expect(screen.getByRole('radio', { name: 'Zamknięte' })).toBeChecked()
        expect(screen.getByText('Ta zmiana ich nie odwoła.')).toBeVisible()
        await userEvent.click(screen.getByRole('radio', { name: 'Jak zwykle (8:00–20:00)' }))
        expect(screen.queryByText('Ta zmiana ich nie odwoła.')).toBeNull()

        await userEvent.click(screen.getByRole('radio', { name: 'Zamknięte' }))
        await press('Zapisz')
        expect(await screen.findByText('Godziny otwarcia są zmienione.')).toBeVisible()
        expect(lastRequest()).toEqual({
            path: panelHoursPath,
            body: { from: '2027-01-29', to: '2027-01-29', hours: 'closed' },
        })
    })

    it('opens an extra day with its own hours', async () => {
        await openCalendar()
        await press('Zmień godziny')
        pickDay('Od dnia', '2027-01-27')
        await choose('Do godziny', '14:30')
        await press('Zapisz')
        expect(await screen.findByText('Godziny otwarcia są zmienione.')).toBeVisible()
        expect(lastRequest().body).toEqual({
            from: '2027-01-27',
            to: '2027-01-27',
            hours: { opens: 8, closes: 14.5 },
        })
    })

    it('closes a span of days and names every visit in it', async () => {
        await openCalendar({ visits: [ania, berta] })
        await press('Zmień godziny')
        pickDay('Od dnia', '2027-01-28')
        pickDay('Do dnia', '2027-02-05')
        expect(screen.getByText('Ania, piątek, 29 stycznia, 8:00–10:30')).toBeVisible()
        expect(screen.getByText('Berta, sobota, 30 stycznia, 12:00–14:30')).toBeVisible()
        await press('Zapisz')
        expect(await screen.findByText('Godziny otwarcia są zmienione.')).toBeVisible()
        expect(lastRequest().body).toEqual({
            from: '2027-01-28',
            to: '2027-02-05',
            hours: 'closed',
        })
    })

    it('blocks the last day until the evening when its date arrives digit by digit', async () => {
        await openCalendar()
        await press('Zablokuj dni')
        pickDay('Do dnia', '')
        expect(screen.getByLabelText('Do dnia')).toHaveValue('')
        pickDay('Do dnia', '2027-01-05')
        pickDay('Do dnia', '2027-02-05')
        expect(screen.getByLabelText('Do godziny')).toHaveDisplayValue('22:00')
        pickDay('Do dnia', '2027-01-29')
        expect(screen.getByLabelText('Do godziny')).toHaveDisplayValue('10:30')
    })

    it.each([
        ['during opening hours', '2027-01-29T14:05Z', '2027-01-29', '15:15'],
        ['after closing', '2027-01-29T19:30Z', '2027-01-30', '8:00'],
    ])('suggests a time that is not over yet %s', async (_, now, day, start) => {
        vi.setSystemTime(now)
        await openCalendar()
        await press('Zablokuj dni')
        expect(screen.getByLabelText('Od dnia')).toHaveValue(day)
        expect(screen.getByLabelText('Od godziny')).toHaveDisplayValue(start)
    })

    it('keeps the form while another block is removed, and gives the focus back', async () => {
        const block = { id: 7, start: '2027-01-29T05:00:00Z', minutes: 16 * 60, note: null }
        const other = { ...block, id: 8, start: '2027-01-30T05:00:00Z' }
        await openCalendar({ blocks: [block, other] })
        const pressIn = (entry: string, name: string) =>
            userEvent.click(within(screen.getByText(entry).closest('details')!).getByText(name))
        const note = () => field('Notatka dla Ciebie (opcjonalnie, bez danych klientek)')

        await pressIn('Zablokowane 29 stycznia', 'Zmień blokadę')
        await userEvent.type(await note(), 'Urlop')
        await pressIn('Zablokowane 30 stycznia', 'Usuń blokadę')
        expect(await screen.findByText(/^Blokada usunięta/)).toBeVisible()
        expect(await note()).toHaveValue('Urlop')

        await pressIn('Zablokowane 29 stycznia', 'Zmień blokadę')
        expect(screen.getByRole('heading', { name: 'Zmień blokadę' })).toHaveFocus()
        expect(await note()).toHaveValue('Urlop')
        await press('Anuluj')
        expect(screen.getByText('Zablokowane 29 stycznia').closest('summary')).toHaveFocus()

        await press('Zablokuj dni')
        await press('Anuluj')
        expect(screen.getByRole('button', { name: 'Zablokuj dni' })).toHaveFocus()
    })

    it('adds a visit with only a name and a phone number, from any tab', async () => {
        await openCalendar()
        await userEvent.click(screen.getByRole('tab', { name: 'Do odpowiedzi' }))
        await press('Dodaj wizytę')
        expect(screen.getByRole('heading', { name: 'Dodaj wizytę' })).toHaveFocus()
        await choose('Godzina', '12:15')
        await userEvent.click(screen.getByRole('checkbox', { name: /^Wzmocnienie/ }))
        await press('Krócej o 30 minut')
        await userEvent.type(await field('Imię klientki'), 'Ola')
        await userEvent.type(await field('Numer telefonu'), '123')
        await press('Zapisz wizytę')
        expect(screen.getByText('Wpisz pełny numer telefonu.')).toBeVisible()
        expect(await field('Numer telefonu')).toHaveFocus()
        expect(answer).not.toHaveBeenCalled()

        await userEvent.type(await field('Numer telefonu'), '456789')
        await press('Zapisz wizytę')
        expect(await screen.findByText(/^Wizyta dodana. Zablokuj/)).toBeVisible()
        expect(lastRequest()).toEqual({
            path: panelVisitChangesPath,
            body: {
                change: 'add',
                start: '2027-01-29T11:15:00.000Z',
                minutes: 120,
                selection: { styling: 'strengthening' },
                client: { name: 'Ola', phone: '123456789', email: '', language: 'pl' },
            },
        })
    })

    it('suggests a known client while the phone number is typed', async () => {
        const ola = { id: 7, name: 'Ola', phone: '+48 512 345 678', email: null }
        const saved = { ...ola, hasConfirmedEmail: false }
        answer.mockImplementation(() => Response.json({ clients: [saved] }))
        await openCalendar()
        await press('Dodaj wizytę')
        await userEvent.click(screen.getByRole('checkbox', { name: /^Wzmocnienie/ }))
        await userEvent.type(await field('Imię klientki'), 'Iza')
        await userEvent.type(await field(emailLabel), 'nowy@example.com')
        await userEvent.type(await field('Numer telefonu'), '512345678')
        await userEvent.click(await screen.findByRole('button', { name: /^Ola/ }))
        expect(lastRequest()).toEqual({
            path: panelClientsPath,
            body: { phone: '512345678', email: 'nowy@example.com' },
        })
        expect(await field('Imię klientki')).toHaveValue('Ola')

        await press('To inna klientka')
        expect(await field('Imię klientki')).toHaveValue('Iza')
        expect(await field('Imię klientki')).toHaveFocus()
        await userEvent.click(await screen.findByRole('button', { name: /^Ola/ }))
        answer.mockImplementation(() => Response.json({}))
        await press('Zapisz wizytę')
        expect(lastRequest().body).toMatchObject({
            clientId: 7,
            client: { name: 'Ola', phone: '+48 512 345 678', email: 'nowy@example.com' },
        })
    })

    it('says that a visit with a known email goes to that client', async () => {
        const ola = { id: 7, name: 'Ola', phone: '512345678', email: 'ola@example.com' }
        answer.mockImplementation(() =>
            Response.json({ clients: [{ ...ola, hasConfirmedEmail: false }] }),
        )
        await openCalendar()
        await press('Dodaj wizytę')
        await userEvent.type(await field(emailLabel), 'Ola@example.com')
        expect(await screen.findByText(/^Ten adres e-mail ma już Ola\./)).toBeVisible()
    })

    it('stops a quick save once when the client is already known', async () => {
        const ola = { id: 7, name: 'Ola', phone: '512345678', email: 'ola@example.com' }
        const clients = [{ ...ola, hasConfirmedEmail: true }]
        answer.mockImplementation((body) =>
            Response.json(Object(body).change === 'add' ? {} : { clients }),
        )
        await openCalendar()
        await press('Dodaj wizytę')
        await userEvent.click(screen.getByRole('checkbox', { name: /^Wzmocnienie/ }))
        await userEvent.type(await field('Imię klientki'), 'Ola')
        fireEvent.change(await field('Numer telefonu'), { target: { value: '512345678' } })
        await press('Zapisz wizytę')
        expect(await screen.findByText(/^Masz już taką klientkę/)).toBeVisible()
        expect(lastRequest().path).toBe(panelClientsPath)

        vi.useFakeTimers({ now: Date.now() })
        fireEvent.click(screen.getByRole('button', { name: /^Ola/ }))
        expect(screen.getByRole('textbox', { name: emailLabel })).toHaveAttribute('readonly')
        // Longer than the pause after which the form searches.
        await act(() => vi.advanceTimersByTimeAsync(500))
        vi.useRealTimers()
        vi.setSystemTime(now)
        await press('To inna klientka')
        await press('Zapisz wizytę')
        expect(lastRequest()).toMatchObject({ path: panelVisitChangesPath })
        expect(lastRequest().body).not.toHaveProperty('clientId')
    })

    it('moves a visit and names the old time to free in Booksy', async () => {
        await openCalendar({ visits: [{ ...ania, status: 'confirmed', inBooksy: true }] })
        await userEvent.click(screen.getByText('Ania'))
        await press('Przenieś wizytę')
        pickDay('Dzień', '')
        pickDay('Dzień', '2027-01-30')
        await choose('Godzina', '9:00')
        expect(screen.getByText('Nowy termin: sobota, 30 stycznia, 9:00–11:30')).toBeVisible()
        await press('Przenieś')

        expect(await screen.findByText(/^Wizyta przeniesiona. Zwolnij w Booksy/)).toBeVisible()
        expect(screen.getByText('Ania, piątek, 29 stycznia, 8:00–10:30')).toBeVisible()
        expect(lastRequest().body).toEqual({
            change: 'move',
            id: 1,
            start: '2027-01-30T08:00:00.000Z',
        })
    })

    it('cancels a visit only after a second yes, and keeps the message after a failure', async () => {
        await openCalendar({ visits: [{ ...ania, status: 'confirmed', inBooksy: true }] })
        await userEvent.click(screen.getByText('Ania'))
        await press('Odwołaj wizytę')
        await press('Nie, zostaw')
        expect(screen.getByRole('button', { name: 'Odwołaj wizytę' })).toHaveFocus()

        await press('Odwołaj wizytę')
        expect(answer).not.toHaveBeenCalled()
        await userEvent.keyboard('Urlop')
        answer.mockImplementationOnce(() =>
            Response.json({ problem: 'unavailable' }, { status: 503 }),
        )
        await press('Tak, odwołaj wizytę')
        expect(await screen.findByText(/^Nie wiadomo, czy wizyta została odwołana/)).toBeVisible()

        await press('Tak, odwołaj wizytę')
        expect(await screen.findByText(/^Wizyta odwołana. Zwolnij .* w Booksy/)).toBeVisible()
        expect(lastRequest().body).toEqual({ change: 'cancel', id: 1, message: 'Urlop' })
    })

    it('asks Klaudia to call a client without an address, instead of offering a message', async () => {
        await openCalendar({
            visits: [{ ...ania, status: 'confirmed', inBooksy: true, email: null }],
        })
        await userEvent.click(screen.getByText('Ania'))
        await press('Odwołaj wizytę')
        expect(screen.getByText(/Daj jej znać telefonicznie/)).toBeVisible()
        expect(screen.queryByRole('textbox')).toBeNull()
    })

    it('marks the days that can still be booked, by the rules of the booking page', async () => {
        const wholeDay = { id: 7, start: '2027-01-30T05:00:00Z', minutes: 16 * 60, note: null }
        const morning = { ...wholeDay, id: 8, start: '2027-02-05T05:00:00Z', minutes: 6 * 60 }
        await openCalendar({
            visits: [ania],
            blocks: [wholeDay, morning],
            changedDays: [
                { day: Date.UTC(2027, 1, 3), hours: { opens: 8, closes: 12 } },
                { day: Date.UTC(2027, 1, 6), hours: null },
            ],
        })
        const month = within(screen.getByRole('region', { name: 'Miesiąc' }))
        const nameOf = (day: RegExp) => month.getByRole('button', { name: day }).ariaLabel
        expect(nameOf(/^sobota, 30 stycznia/)).toBe('sobota, 30 stycznia, blokady: 1')
        expect(month.queryAllByText(/wolne terminy/)).toHaveLength(0)

        await userEvent.click(month.getByRole('button', { name: 'Następny miesiąc' }))
        expect(nameOf(/^środa, 3 lutego/)).toMatch(/wolne terminy$/)
        expect(nameOf(/^piątek, 5 lutego/)).toMatch(/wolne terminy$/)
        expect(nameOf(/^sobota, 6 lutego/)).not.toMatch(/wolne terminy/)
        expect(month.getAllByText(/wolne terminy/)).toHaveLength(6)
    })
})

describe('removing the data of a client', () => {
    const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }))
    const contact = 'Numer telefonu lub adres e-mail klientki'
    const ola = { id: 7, name: 'Ola', phone: '512345678', email: 'ola@example.com' }
    const unavailable = () => Response.json({ problem: 'unavailable' }, { status: 503 })

    async function search(text: string) {
        answers.set(sessionPath, signedIn)
        await renderAt('/admin')
        await userEvent.click(await screen.findByRole('button', { name: 'Usuń dane klientki' }))
        await userEvent.type(await field(contact), text)
        await press('Szukaj')
    }

    it('happens only after a warning and a second yes', async () => {
        answer.mockImplementation(() => Response.json({ clients: [ola] }))
        await search('ola@example.com')
        expect(answer).toHaveBeenLastCalledWith({ email: 'ola@example.com' })
        await userEvent.click(await screen.findByRole('button', { name: /^Ola/ }))
        expect(screen.getByText('Tego nie da się cofnąć.')).toBeVisible()
        expect(screen.getByRole('button', { name: 'Nie, zostaw' })).toHaveFocus()
        expect(answer).toHaveBeenCalledOnce()

        answer.mockImplementationOnce(() =>
            Response.json({ problem: 'upcomingVisit' }, { status: 409 }),
        )
        await press('Tak, usuń dane')
        expect(await screen.findByText(/^Ta klientka ma jeszcze wizytę lub prośbę/)).toBeVisible()

        answer.mockImplementation(() => Response.json({}))
        await press('Tak, usuń dane')
        expect(await screen.findByText('Dane klientki są usunięte.')).toBeVisible()
        expect(answer).toHaveBeenLastCalledWith({ id: 7 })
        expect(vi.mocked(fetch).mock.calls.at(-1)![0]).toBe(panelClientRemovalsPath)
    })

    it('never says that a client is missing when the search failed', async () => {
        answer.mockImplementation(unavailable)
        await search('512345678')
        expect(await screen.findByText(/^Nie udało się wyszukać/)).toBeVisible()

        answer.mockImplementation(() => Response.json({ clients: [] }))
        await press('Szukaj')
        expect(await screen.findByText(/^Nie ma klientki/)).toBeVisible()
    })
})
