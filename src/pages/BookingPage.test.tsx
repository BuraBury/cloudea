import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { bookingPath, carePath, policyPath } from '../data/links.ts'
import { chooseLanguage } from '../i18n/chosenLanguage.ts'
import { hydratePrerendered } from '../test/hydratePrerendered.tsx'
import { renderAt } from '../test/renderAt.tsx'

const summary = () => screen.getByRole('status')
const group = (name: string) => within(screen.getByRole('group', { name }))
const choose = (role: 'radio' | 'checkbox', name: RegExp) =>
    userEvent.click(screen.getByRole(role, { name }))
const count = (name: RegExp) => screen.getByRole('spinbutton', { name })
const setCount = (name: RegExp, value: string) => userEvent.type(count(name), value)

beforeEach(() => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json({ starts: [] }))
})

afterEach(() => {
    vi.restoreAllMocks()
})

it('adds up a styling with a pedicure, effects and decorations', async () => {
    await renderAt(bookingPath)
    await choose('radio', /^Przedłużenie żelowe/)
    await choose('radio', /^M 170/)
    await choose('radio', /^Opracowanie podeszwy \+ hybryda/)
    await choose('checkbox', /^French/)
    await choose('checkbox', /^Princess/)
    await setCount(/^Proste/, '3')

    expect(summary()).toHaveTextContent(/cena: 367,50 zł/)
    expect(summary()).toHaveTextContent(/czas: 5 godz\.$/)
})

it('says what to change until the choice is possible', async () => {
    await renderAt(bookingPath)
    expect(summary()).toHaveTextContent(/^Wybierz stylizację, pedicure/)

    await choose('radio', /^Uzupełnienie/)
    expect(summary()).toHaveTextContent('Wybierz długość: S, M lub L.')

    await choose('radio', /^S 130/)
    expect(summary()).toHaveTextContent(/cena: 130 zł.*czas: 2 godz\. 30 min$/)
})

it('locks effects and decorations until there is a styling or pedicure', async () => {
    await renderAt(bookingPath)
    const aura = screen.getByRole('checkbox', { name: /^Aura/ })
    const simple = count(/^Proste/)
    expect(aura).toBeDisabled()
    expect(simple).toBeDisabled()
    expect(screen.getByRole('group', { name: 'Efekty' })).toHaveAccessibleDescription(
        /^Najpierw wybierz stylizację lub pedicure/,
    )
    expect(screen.getByRole('checkbox', { name: /^Zdjęcie stylizacji/ })).toBeEnabled()

    await choose('radio', /^Hybryda/)
    expect(aura).toBeEnabled()
    expect(simple).toBeEnabled()
})

it('takes effects and decorations away with the last styling or pedicure', async () => {
    await renderAt(`${bookingPath}?styling=strengthening&pedicure=soles&aura=true&simple=4`)
    await choose('radio', /^Bez stylizacji/)
    expect(screen.getByRole('checkbox', { name: /^Aura/ })).toBeChecked()

    await choose('radio', /^Bez pedicure/)
    expect(screen.getByRole('checkbox', { name: /^Aura/ })).not.toBeChecked()
    expect(count(/^Proste/)).toHaveValue(0)
    expect(summary()).toHaveTextContent(/^Wybierz stylizację/)
})

it('offers a removal only without a new styling', async () => {
    await renderAt(bookingPath)
    const removal = screen.getByRole('checkbox', { name: /^Zdjęcie stylizacji/ })
    await userEvent.click(removal)
    expect(summary()).toHaveTextContent(/cena: 50 zł/)

    await choose('radio', /^Wzmocnienie/)
    expect(removal).toBeDisabled()
    expect(removal).not.toBeChecked()
    expect(removal).toHaveAccessibleDescription(/gdy nie robisz nowej/)
    expect(summary()).toHaveTextContent(/cena: 130 zł/)

    await choose('radio', /^Bez stylizacji/)
    await choose('radio', /^Hybryda bez/)
    expect(removal).toBeEnabled()
})

it('says when a styling counts as a new one', async () => {
    await renderAt(bookingPath)
    expect(screen.getByRole('group', { name: 'Stylizacja' })).toHaveAccessibleDescription(
        'Stylizacja noszona powyżej 3 tygodni traktowana jest jako odnowa.',
    )
})

it('asks for a length only where the price depends on it', async () => {
    await renderAt(bookingPath)
    expect(screen.queryByRole('group', { name: 'Długość' })).toBeNull()

    await choose('radio', /^Uzupełnienie, korekta żelowa od 130\szł$/)
    await choose('radio', /^L 160/)
    await choose('radio', /^Przedłużenie/)
    expect(group('Długość').getByRole('radio', { name: /^L 190/ })).toBeChecked()
    expect(group('Stylizacja').getByRole('group', { name: 'Długość' })).toBeVisible()

    await choose('radio', /^Wzmocnienie/)
    expect(screen.queryByRole('group', { name: 'Długość' })).toBeNull()
    expect(summary()).toHaveTextContent(/cena: 130 zł/)
})

it('scrolls the lengths into view together with their styling', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    await renderAt(bookingPath)
    await choose('radio', /^Przedłużenie/)

    const extension = screen.getByRole('radio', { name: /^Przedłużenie/ })
    const lengths = screen.getByRole('group', { name: 'Długość' })
    expect(extension).toBeChecked()
    await vi.waitFor(() => {
        const scrolled = scrollIntoView.mock.contexts.at(-1)
        expect(scrolled).toContainElement(extension)
        expect(scrolled).toContainElement(lengths)
    })
})

it('lets every choice be taken back', async () => {
    await renderAt(`${bookingPath}?pedicure=soles&removal=true&repair=2`)
    await choose('radio', /^Bez pedicure/)
    await choose('checkbox', /^Zdjęcie stylizacji/)
    expect(summary()).toHaveTextContent(/cena: 40 zł.*czas: 30 min$/)

    await setCount(/^Naprawa/, '0')
    expect(summary()).toHaveTextContent(/^Wybierz stylizację/)
})

it('changes the number of nails with the arrows and stays within 0 and 20', async () => {
    await renderAt(`${bookingPath}?styling=strengthening&simple=19`)
    const more = screen.getByRole('button', { name: 'Więcej: Proste' })
    const fewer = screen.getByRole('button', { name: 'Mniej: Proste' })

    await userEvent.click(more)
    expect(count(/^Proste/)).toHaveValue(20)
    expect(more).toBeDisabled()

    await userEvent.click(fewer)
    expect(count(/^Proste/)).toHaveValue(19)

    await userEvent.type(count(/^Proste/), '{Backspace}7')
    expect(count(/^Proste/)).toHaveDisplayValue('7')

    await setCount(/^Proste/, '45')
    expect(count(/^Proste/)).toHaveValue(20)

    await userEvent.clear(count(/^Proste/))
    expect(count(/^Proste/)).toHaveValue(0)
    expect(fewer).toBeDisabled()
    expect(summary()).toHaveTextContent(/cena: 130 zł/)
})

it('fills in a preset after the prerendered page has loaded', async () => {
    const consoleError = vi.spyOn(console, 'error')
    const { onRecoverableError, unmount } = await hydratePrerendered(
        bookingPath,
        '?styling=strengthening&aura=true&simple=4',
    )

    expect(screen.getByRole('radio', { name: /^Wzmocnienie/ })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: /^Aura/ })).toBeChecked()
    expect(count(/^Proste/)).toHaveValue(4)
    expect(summary()).toHaveTextContent(/cena: 160 zł/)
    expect(screen.getByRole('link', { name: 'de' })).toHaveAttribute(
        'href',
        `/de${bookingPath}?styling=strengthening&aura=true&simple=4`,
    )
    expect(onRecoverableError).not.toHaveBeenCalled()
    expect(consoleError).not.toHaveBeenCalled()

    unmount()
})

it('clears every choice at once and starts from the top', async () => {
    await renderAt(`${bookingPath}?styling=refill&length=M&pedicure=soles&aura=true&simple=4`)
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }))

    expect(screen.getByRole('radio', { name: 'Bez stylizacji' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Bez stylizacji' })).toHaveFocus()
    expect(screen.getByRole('radio', { name: 'Bez pedicure' })).toBeChecked()
    expect(screen.queryAllByRole('checkbox', { checked: true })).toEqual([])
    expect(count(/^Proste/)).toHaveValue(0)
    expect(summary()).toHaveTextContent(/^Wybierz stylizację/)
    expect(screen.queryByRole('button', { name: 'Reset' })).toBeNull()
})

it.each([
    '?styling=acrylic',
    '?styling=strengthening&repair=21',
    '?styling=refill&styling=extension',
    '?styling=strengthening&aura=%7B',
    '?styling=%E0%A4%A',
    '?aura=true',
])('starts empty at the wrong address %s', async (search) => {
    await renderAt(bookingPath + search)

    expect(screen.getByRole('radio', { name: 'Bez stylizacji' })).toBeChecked()
    expect(screen.queryAllByRole('checkbox', { checked: true })).toEqual([])
    expect(summary()).toHaveTextContent(/^Wybierz stylizację/)
})

it('keeps the preset and later choices when the language changes', async () => {
    await renderAt(`${bookingPath}?styling=refill&length=M`)
    await choose('radio', /^Hybryda/)
    const german = screen.getByRole('link', { name: 'de' })
    expect(german).toHaveAttribute('href', `/de${bookingPath}?styling=refill&length=M`)

    await userEvent.click(german)
    expect(
        await screen.findByRole('heading', { name: 'Termin buchen Leistungen wählen' }),
    ).toBeVisible()
    expect(summary()).toHaveTextContent(/Preis: 270 PLN.*Dauer: 5 Std\.$/)
})

it('keeps the preset when it switches to the language chosen before', async () => {
    chooseLanguage('de')
    await renderAt(`${bookingPath}?styling=strengthening`)

    expect(
        await screen.findByRole('heading', { name: 'Termin buchen Leistungen wählen' }),
    ).toBeVisible()
    expect(summary()).toHaveTextContent(/Preis: 130 PLN/)
    expect(screen.getByRole('link', { name: 'pl' })).toHaveAttribute(
        'href',
        `${bookingPath}?styling=strengthening`,
    )
})

it('explains a problem in German', async () => {
    await renderAt(`/de${bookingPath}?styling=refill`)
    expect(summary()).toHaveTextContent('Wähle eine Länge: S, M oder L.')
})

it('has nothing that pretends to send the choice', async () => {
    await renderAt(`${bookingPath}?styling=strengthening`)
    const form = document.querySelector('form')!
    expect(form.querySelector('[type=submit], button:not([type])')).toBeNull()
})

it.each(['/', carePath, policyPath].flatMap((path) => [path, `/de${path}`]))(
    'is linked from %s, unlike the panel',
    async (path) => {
        await renderAt(path.replace(/\/$/, '') || '/')
        const addresses = screen
            .getAllByRole('link', { hidden: true })
            .map((link) => link.getAttribute('href'))

        const isGerman = path.startsWith('/de')
        expect(addresses).toContain(isGerman ? `/de${bookingPath}` : bookingPath)
        expect(addresses.join(' ')).not.toContain('/admin')
    },
)

it.each([bookingPath, `/de${bookingPath}`])(
    'has no link on %s that would start the booking over',
    async (path) => {
        await renderAt(path)
        expect(document.querySelector(`a[href="${path}"]:not([hreflang])`)).toBeNull()
    },
)
