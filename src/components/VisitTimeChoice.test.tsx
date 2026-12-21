import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { bookingPath, freeTimesPath, sessionPath } from '../data/links.ts'
import { renderAt } from '../test/renderAt.tsx'

const januaryMorning = '2027-01-29T07:00:00.000Z'
const januaryNoon = '2027-01-29T11:00:00.000Z'
const nextDay = '2027-01-30T07:30:00.000Z'
const february = '2027-02-05T07:00:00.000Z'
const laterInFebruary = '2027-02-06T07:00:00.000Z'
const allStarts = [januaryMorning, januaryNoon, nextDay, february, laterInFebruary]

const strengthening = `${bookingPath}?styling=strengthening`

const matchMediaOnPhone = globalThis.matchMedia
const answerWith = (...starts: string[]) => Response.json({ starts })
const server = vi.fn<typeof fetch>()

const summary = () => screen.getByRole('status')
const radio = (name: string | RegExp) => screen.findByRole('radio', { name })
const pick = async (...names: (string | RegExp)[]) => {
    for (const name of names) await userEvent.click(await radio(name))
}
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))
const visitTime = () => within(screen.getByRole('group', { name: 'Termin' }))
const offered = (group: string) =>
    within(screen.getByRole('group', { name: group }))
        .getAllByRole('radio')
        .map((input) => input.getAttribute('aria-label') ?? input.parentElement!.textContent)

beforeEach(() => {
    vi.setSystemTime('2027-01-25T12:00Z')
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) =>
        input === sessionPath ? Response.json({ email: null }) : server(input, init),
    )
    server.mockReset().mockImplementation(async () => answerWith(...allStarts))
})

afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
})

it('waits for a possible choice and opens on the first free day', async () => {
    await renderAt(`${bookingPath}?styling=refill`)
    expect(visitTime().getByText(/^Najpierw wybierz usługi/)).toBeVisible()
    expect(server).not.toHaveBeenCalled()

    await pick(/^M 140/)
    expect(await radio('piątek, 29 stycznia')).toBeChecked()
    expect(server).toHaveBeenCalledExactlyOnceWith(
        `${freeTimesPath}?styling=refill&length=M`,
        expect.anything(),
    )
    expect(visitTime().getByText('styczeń 2027')).toBeVisible()
    expect(offered('Godzina, piątek, 29 stycznia')).toEqual(['8:00', '12:00'])
    expect(screen.queryByRole('radio', { name: '8:00', checked: true })).toBeNull()
    expect(summary()).not.toHaveTextContent('Termin')
})

it('shows the whole month from Monday but offers only days with free times', async () => {
    await renderAt(strengthening)
    await radio('piątek, 29 stycznia')

    expect(offered('Dzień')).toEqual(['piątek, 29 stycznia', 'sobota, 30 stycznia'])
    expect(screen.getAllByRole('columnheader').map((day) => day.textContent)).toEqual([
        ...['pon.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.', 'niedz.'],
    ])
    const days = screen.getAllByRole('cell').map((cell) => cell.textContent)
    expect(days.filter(Boolean)).toEqual(Array.from({ length: 31 }, (_, day) => `${day + 1}`))
    expect(days.indexOf('1')).toBe(4)
    expect(screen.getByRole('cell', { current: 'date' })).toHaveTextContent('25')
})

it('shows the picked time in the summary until another day is picked', async () => {
    await renderAt(strengthening)
    await pick('12:00')
    expect(summary()).toHaveTextContent(/Termin: pt\., 29 sty, 12:00$/)

    await pick('sobota, 30 stycznia')
    expect(summary()).not.toHaveTextContent('Termin')
    expect(await radio('8:30')).not.toBeChecked()
})

it('keeps the picked time while other months are shown', async () => {
    await renderAt(strengthening)
    await pick('8:00')
    expect(screen.getByRole('button', { name: 'Poprzedni miesiąc' })).toBeDisabled()

    await press('Następny miesiąc')
    expect(visitTime().getByText('luty 2027')).toHaveAttribute('aria-live', 'polite')
    expect(offered('Dzień')).toEqual(['piątek, 5 lutego', 'sobota, 6 lutego'])
    expect(summary()).toHaveTextContent(/29 sty, 8:00$/)

    await press('Następny miesiąc')
    expect(visitTime().getByText('marzec 2027')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Następny miesiąc' })).toBeDisabled()
    expect(await radio('8:00')).toBeChecked()
})

it('works with the keyboard, also in a month without the chosen day', async () => {
    await renderAt(strengthening)
    await pick('piątek, 29 stycznia')
    await userEvent.keyboard('{ArrowRight}')
    expect(await radio('sobota, 30 stycznia')).toBeChecked()

    screen.getByRole('button', { name: 'Następny miesiąc' }).focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.tab()
    expect(await radio('piątek, 5 lutego')).toHaveFocus()
    expect(await radio('piątek, 5 lutego')).not.toBeChecked()

    await userEvent.keyboard(' ')
    expect(await radio('piątek, 5 lutego')).toBeChecked()
    await userEvent.tab()
    await userEvent.keyboard(' ')
    expect(summary()).toHaveTextContent(/Termin: pt\., 5 lut, 8:00$/)
})

it('shows 4 hours of a day on a small screen until more are asked for', async () => {
    const hoursOn = (date: string, ...hours: number[]) =>
        hours.map((hour) => `${date}T${String(hour).padStart(2, '0')}:00:00.000Z`)
    const friday = 'Godzina, piątek, 29 stycznia'
    const allHours = ['8:00', '9:00', '10:00', '11:00', '12:00', '13:00']
    server.mockImplementation(async () =>
        answerWith(
            ...hoursOn('2027-01-29', 7, 8, 9, 10, 11, 12),
            ...hoursOn('2027-01-30', 7, 8, 9, 10, 11),
            ...hoursOn('2027-02-05', 7, 8, 9, 10),
        ),
    )
    await renderAt(strengthening)
    await radio('8:00')
    expect(offered(friday)).toEqual(allHours.slice(0, 4))

    await press('Więcej godzin')
    expect(offered(friday)).toEqual(allHours)
    expect(await radio('12:00')).toHaveFocus()
    expect(await radio('12:00')).not.toBeChecked()

    const fewer = screen.getByRole('button', { name: 'Mniej godzin' })
    expect(fewer).toHaveTextContent('Mniej')
    await userEvent.click(fewer)
    expect(offered(friday)).toEqual(allHours.slice(0, 4))
    expect(screen.getByRole('button', { name: 'Więcej godzin' })).toHaveFocus()

    await press('Więcej godzin')
    await pick('13:00')
    await press('Mniej godzin')
    expect(offered(friday)).toEqual([...allHours.slice(0, 4), '13:00'])
    expect(await radio('13:00')).toBeChecked()
    expect(summary()).toHaveTextContent(/13:00$/)
    await press('Więcej godzin')
    expect(await radio('12:00')).toHaveFocus()

    await pick('sobota, 30 stycznia')
    expect(offered('Godzina, sobota, 30 stycznia')).toHaveLength(4)
    expect(screen.getByRole('button', { name: 'Więcej godzin' })).toHaveTextContent(/^Więcej$/)

    await press('Następny miesiąc')
    await pick('piątek, 5 lutego')
    expect(offered('Godzina, piątek, 5 lutego')).toHaveLength(4)
    expect(screen.queryByRole('button', { name: 'Więcej godzin' })).toBeNull()
})

it('shows all hours of a day at once on a wide screen', async () => {
    vi.spyOn(globalThis, 'matchMedia').mockImplementation((query) => ({
        ...matchMediaOnPhone(query),
        matches: true,
    }))
    const hours = ['07', '08', '09', '10', '11', '12']
    server.mockResolvedValue(answerWith(...hours.map((hour) => `2027-01-29T${hour}:00:00.000Z`)))
    await renderAt(strengthening)
    await radio('8:00')

    expect(offered('Godzina, piątek, 29 stycznia')).toHaveLength(6)
    expect(screen.queryByRole('button', { name: 'Więcej godzin' })).toBeNull()
})

it('keeps a picked hour in view when shorter services put more hours before it', async () => {
    const noon = '2027-01-29T11:00:00.000Z'
    const earlier = ['07', '08', '09', '10'].map((hour) => `2027-01-29T${hour}:00:00.000Z`)
    server.mockResolvedValueOnce(answerWith(noon))
    server.mockResolvedValueOnce(answerWith(...earlier, noon))
    await renderAt(strengthening)
    await pick('12:00', /^Hybryda bez/)

    expect(await radio('8:00')).toBeEnabled()
    expect(await radio('12:00')).toBeChecked()
})

it('keeps a picked time that still fits other services', async () => {
    await renderAt(strengthening)
    await pick('8:00', /^Hybryda bez/)

    expect(server).toHaveBeenCalledTimes(2)
    await vi.waitFor(async () => expect(await radio('8:00')).toBeEnabled())
    expect(await radio('8:00')).toBeChecked()
    expect(summary()).toHaveTextContent(/8:00$/)
})

it('drops a picked time that no longer fits, says so and keeps the day', async () => {
    await renderAt(strengthening)
    await pick('sobota, 30 stycznia', '8:30')
    server.mockResolvedValue(answerWith(januaryMorning, '2027-01-30T07:00:00.000Z'))
    await pick(/^Hybryda bez/)

    const message = await screen.findByText('Wybrana godzina nie jest już dostępna. Wybierz inną.')
    expect(message).toHaveAttribute('aria-live', 'polite')
    expect(summary()).not.toHaveTextContent('Termin')
    expect(await radio('sobota, 30 stycznia')).toBeChecked()

    await pick('8:00')
    expect(message).toBeInTheDocument()
    expect(message).toBeEmptyDOMElement()
    expect(summary()).toHaveTextContent(/30 sty, 8:00$/)
})

it('moves to the first free day when the chosen one is gone', async () => {
    await renderAt(strengthening)
    await radio('piątek, 29 stycznia')
    await press('Następny miesiąc')
    await pick('piątek, 5 lutego')
    server.mockResolvedValue(answerWith(januaryMorning))
    await pick(/^Hybryda bez/)

    expect(await radio('piątek, 29 stycznia')).toBeChecked()
    expect(visitTime().getByText('styczeń 2027')).toBeVisible()
})

it('does not ask again when the length of the visit stays the same', async () => {
    await renderAt(strengthening)
    await radio('piątek, 29 stycznia')
    await userEvent.click(screen.getByRole('checkbox', { name: /^Aura/ }))
    await userEvent.type(screen.getByRole('spinbutton', { name: /^Proste/ }), '12')

    expect(server).toHaveBeenCalledOnce()
})

it('says when there are no free times at all', async () => {
    server.mockResolvedValue(answerWith())
    await renderAt(strengthening)

    expect(await screen.findByText(/^W ciągu najbliższych 8 tygodni nie ma/)).toBeVisible()
    expect(visitTime().queryAllByRole('radio')).toEqual([])
})

it.each([
    ['an error', async () => new Response(null, { status: 503 })],
    ['a lost connection', () => Promise.reject(new TypeError())],
])('offers another try after %s', async (_, fail) => {
    server.mockImplementation(fail)
    await renderAt(strengthening)
    expect(await screen.findByText('Nie udało się sprawdzić wolnych terminów.')).toBeVisible()

    server.mockResolvedValue(answerWith(...allStarts))
    await press('Spróbuj ponownie')
    expect(screen.getByRole('group', { name: 'Termin' })).toHaveFocus()
    expect(await radio('piątek, 29 stycznia')).toBeChecked()
    expect(screen.queryByRole('button', { name: 'Spróbuj ponownie' })).toBeNull()
})

it('ignores an answer that arrives after a newer one', async () => {
    const answers: ((response: Response) => void)[] = []
    server.mockImplementation(() => new Promise((resolve) => answers.push(resolve)))
    await renderAt(strengthening)
    expect(visitTime().getByText('Szukam wolnych terminów…')).toBeVisible()
    await pick(/^Hybryda bez/)

    answers[1](answerWith(nextDay))
    expect(await radio('sobota, 30 stycznia')).toBeChecked()
    answers[0](answerWith(januaryMorning))
    await new Promise((resolve) => setTimeout(resolve))
    expect(offered('Dzień')).toEqual(['sobota, 30 stycznia'])
})

it('keeps the calendar in place but locked while it looks for new times', async () => {
    await renderAt(strengthening)
    await radio('8:00')
    server.mockReturnValue(new Promise(() => {}))
    await pick(/^Hybryda bez/)

    expect(visitTime().getByText('Szukam wolnych terminów…')).toBeVisible()
    expect(await radio('piątek, 29 stycznia')).toBeDisabled()
    expect(await radio('8:00')).toBeDisabled()
})

it('forgets the picked day and time with Reset', async () => {
    await renderAt(strengthening)
    await pick('sobota, 30 stycznia', '8:30')
    await press('Reset')
    expect(visitTime().queryAllByRole('radio')).toEqual([])

    await pick(/^Wzmocnienie/)
    expect(await radio('piątek, 29 stycznia')).toBeChecked()
    expect(summary()).not.toHaveTextContent('Termin')
})

it('shows salon time to a visitor in another time zone, in German', async () => {
    vi.stubEnv('TZ', 'Pacific/Auckland')
    expect(new Date().getHours()).toBe(1)
    await renderAt(`/de${strengthening}`)
    expect(await radio('Freitag, 29. Januar')).toBeChecked()

    expect(screen.getAllByRole('columnheader')[0]).toHaveTextContent('Mo')
    expect(offered('Uhrzeit, Freitag, 29. Januar')).toEqual(['8:00', '12:00'])
    await userEvent.click(screen.getByRole('button', { name: 'Nächster Monat' }))
    expect(visitTime().getByText('Februar 2027')).toBeVisible()

    await pick('8:00')
    expect(summary()).toHaveTextContent(/Termin: Fr\., 29\. Jan\., 8:00$/)
})
