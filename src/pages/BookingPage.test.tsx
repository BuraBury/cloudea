import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { bookingPath, carePath, policyPath } from '../data/links.ts'
import { hydratePrerendered } from '../test/hydratePrerendered.tsx'
import { renderAt } from '../test/renderAt.tsx'

const summary = () => screen.getByRole('status')
const group = (name: string) => within(screen.getByRole('group', { name }))
const choose = (role: 'radio' | 'checkbox', name: RegExp) =>
    userEvent.click(screen.getByRole(role, { name }))
const setCount = (name: RegExp, count: string) =>
    userEvent.selectOptions(screen.getByRole('combobox', { name }), count)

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
    await setCount(/^Proste/, '3 paznokcie')

    expect(summary()).toHaveTextContent(/cena: 367,50 zł/)
    expect(summary()).toHaveTextContent(/czas: 5 godzin$/)
})

it('says what to change until the choice is possible', async () => {
    await renderAt(bookingPath)
    expect(summary()).toHaveTextContent(/^Wybierz stylizację, pedicure/)

    await choose('radio', /^Uzupełnienie/)
    expect(summary()).toHaveTextContent('Wybierz długość: S, M lub L.')

    await choose('radio', /^S 130/)
    expect(summary()).toHaveTextContent(/cena: 130 zł.*czas: 2 godziny 30 minut$/)
})

it('locks effects and decorations until there is a styling or pedicure', async () => {
    await renderAt(bookingPath)
    const aura = screen.getByRole('checkbox', { name: /^Aura/ })
    const simple = screen.getByRole('combobox', { name: /^Proste/ })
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
    expect(screen.getByRole('combobox', { name: /^Proste/ })).toHaveDisplayValue('0 paznokci')
    expect(summary()).toHaveTextContent(/^Wybierz stylizację/)
})

it('asks for a length only where the price depends on it', async () => {
    await renderAt(bookingPath)
    expect(screen.queryByRole('group', { name: 'Długość' })).toBeNull()

    await choose('radio', /^Uzupełnienie/)
    await choose('radio', /^L 160/)
    await choose('radio', /^Przedłużenie/)
    expect(group('Długość').getByRole('radio', { name: /^L 190/ })).toBeChecked()

    await choose('radio', /^Wzmocnienie/)
    expect(screen.queryByRole('group', { name: 'Długość' })).toBeNull()
    expect(summary()).toHaveTextContent(/cena: 130 zł/)
})

it('lets every choice be taken back', async () => {
    await renderAt(`${bookingPath}?styling=strengthening&pedicure=soles&removal=true&repair=2`)
    await choose('radio', /^Bez stylizacji/)
    await choose('radio', /^Bez pedicure/)
    await choose('checkbox', /^Zdjęcie stylizacji/)
    expect(summary()).toHaveTextContent(/cena: 40 zł.*czas: 30 minut$/)

    await setCount(/^Naprawa/, '0 paznokci')
    expect(summary()).toHaveTextContent(/^Wybierz stylizację/)
})

it.each([
    [bookingPath, ['0 paznokci', '1 paznokieć', '4 paznokcie', '5 paznokci', '20 paznokci']],
    [`/de${bookingPath}`, ['0 Nägel', '1 Nagel', '4 Nägel', '5 Nägel', '20 Nägel']],
])('counts nails in the language of %s', async (path, expected) => {
    await renderAt(path)
    const [counts] = screen.getAllByRole('combobox')
    const texts = within(counts)
        .getAllByRole('option')
        .map((option) => option.textContent)

    expect(texts).toHaveLength(21)
    expect([0, 1, 4, 5, 20].map((count) => texts[count])).toEqual(expected)
})

it('fills in a preset after the prerendered page has loaded', async () => {
    const consoleError = vi.spyOn(console, 'error')
    const { onRecoverableError, unmount } = await hydratePrerendered(
        bookingPath,
        '?styling=strengthening&aura=true&simple=4',
    )

    expect(screen.getByRole('radio', { name: /^Wzmocnienie/ })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: /^Aura/ })).toBeChecked()
    expect(screen.getByRole('combobox', { name: /^Proste/ })).toHaveDisplayValue('4 paznokcie')
    expect(summary()).toHaveTextContent(/cena: 160 zł/)
    expect(screen.getByRole('link', { name: 'de' })).toHaveAttribute(
        'href',
        `/de${bookingPath}?styling=strengthening&aura=true&simple=4`,
    )
    expect(onRecoverableError).not.toHaveBeenCalled()
    expect(consoleError).not.toHaveBeenCalled()

    unmount()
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
    expect(await screen.findByRole('heading', { name: 'Termin buchen' })).toBeVisible()
    expect(summary()).toHaveTextContent(/Preis: 270 PLN.*Dauer: 5 Stunden$/)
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

it.each(['/', carePath, policyPath, '/nope'].flatMap((path) => [path, `/de${path}`]))(
    'is not linked from %s',
    async (path) => {
        await renderAt(path.replace(/\/$/, '') || '/')
        const addresses = screen
            .getAllByRole('link', { hidden: true })
            .map((link) => link.getAttribute('href'))

        expect(addresses).not.toEqual([])
        expect(addresses.join(' ')).not.toContain(bookingPath)
    },
)
