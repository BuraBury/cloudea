import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    bookingPath,
    freeTimesPath,
    sessionPath,
    signInCodePath,
    signInPath,
} from '../data/links.ts'
import { renderAt } from '../test/renderAt.tsx'

const email = 'ania@example.com'
const signedOut = () => Response.json({ email: null })
const signedIn = () => Response.json({ email })
const done = () => new Response(null, { status: 204 })
const refused = (problem: string) => () => Response.json({ problem }, { status: 400 })

const answers = new Map<string, () => Response>()
const server = vi.fn<typeof fetch>()

const sentTo = (path: string) =>
    server.mock.calls
        .filter(([called]) => called === path)
        .map(([, init]) => init?.body && JSON.parse(String(init.body)))

const emailField = (name = 'Adres e-mail') => screen.findByRole('textbox', { name })
const codeField = (name = 'Kod potwierdzający') => screen.findByRole('textbox', { name })
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))

async function openSignIn(path = bookingPath, confirm = 'Potwierdź wybór') {
    await renderAt(`${path}?styling=strengthening`)
    await userEvent.click(await screen.findByRole('radio', { name: '8:00' }))
    await press(confirm)
}

async function askForCode() {
    await userEvent.type(await emailField(), `${email}{Enter}`)
    return codeField()
}

beforeEach(() => {
    answers.set(sessionPath, signedOut).set(signInCodePath, done).set(signInPath, signedIn)
    server.mockReset().mockImplementation(async (input) => {
        const path = String(input)
        if (path.startsWith(freeTimesPath)) {
            return Response.json({ starts: ['2027-01-29T07:00:00.000Z'] })
        }
        return answers.get(path)!()
    })
    vi.setSystemTime('2027-01-25T12:00Z')
    vi.spyOn(globalThis, 'fetch').mockImplementation(server)
})

afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
})

it('confirms the email with the keyboard and keeps the services and time', async () => {
    await openSignIn()

    const address = await emailField()
    expect(address).toHaveAttribute('type', 'email')
    expect(address).toHaveAttribute('autocomplete', 'email')
    expect(address).not.toHaveFocus()

    const code = await askForCode()
    expect(sentTo(signInCodePath)).toEqual([{ email }])
    expect(code).toHaveFocus()
    expect(code).toHaveAttribute('autocomplete', 'one-time-code')
    expect(code).toHaveAttribute('inputmode', 'numeric')

    await userEvent.paste(' 1234 5678 ')
    expect(code).toHaveValue('12345678')
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByText(`E-mail potwierdzony: ${email}`)).toBeVisible()
    expect(sentTo(signInPath)).toEqual([{ email, code: '12345678' }])
    expect(screen.getByRole('region', { name: 'Twoje dane' })).toHaveFocus()
    expect(screen.getByText(/29 stycznia.*8:00$/)).toBeInTheDocument()

    expect(screen.queryByRole('button', { name: 'Wyloguj się' })).toBeNull()
    expect(await screen.findByRole('textbox', { name: 'Imię' })).toBeVisible()
})

it('shows the address of a client who is still signed in', async () => {
    answers.set(sessionPath, signedIn)
    await openSignIn()
    expect(await screen.findByText(`E-mail potwierdzony: ${email}`)).toBeVisible()
    expect(screen.queryByRole('textbox', { name: 'Adres e-mail' })).toBeNull()
})

it('keeps the code while the choice is changed', async () => {
    await openSignIn()
    await userEvent.type(await askForCode(), '1234')
    await userEvent.click(screen.getByText('Wybrane usługi'))
    await press('Zmień wybór')
    await userEvent.click(await screen.findByRole('radio', { name: '8:00' }))
    await press('Potwierdź wybór')
    expect(await codeField()).toHaveValue('1234')
})

it('explains a wrong address at its field without asking the server', async () => {
    await openSignIn()
    const address = await emailField()
    await userEvent.type(address, 'ania')
    await press('Wyślij kod')

    expect(address).toHaveAttribute('aria-invalid', 'true')
    expect(address).toHaveFocus()
    expect(address).toHaveAccessibleDescription(/^Wpisz pełny adres e-mail/)
    expect(screen.getByText(/^Wpisz pełny adres/)).toHaveAttribute('aria-live', 'polite')
    expect(sentTo(signInCodePath)).toEqual([])

    await userEvent.type(address, '@example.com')
    expect(address).toHaveAttribute('aria-invalid', 'false')
    expect(address).not.toHaveAccessibleDescription()
})

it.each([
    ['tooMany', 'Za dużo prób. Spróbuj ponownie później.'],
    ['unavailable', 'Coś poszło nie tak. Spróbuj ponownie za chwilę.'],
])('says why no code was sent: %s', async (problem, text) => {
    answers.set(signInCodePath, refused(problem))
    await openSignIn()
    await userEvent.type(await emailField(), `${email}{Enter}`)

    expect(await screen.findByText(text)).toBeVisible()
    expect(await emailField()).toHaveValue(email)
    expect(await emailField()).toHaveAttribute('aria-invalid', 'false')
})

it('explains an incomplete and a wrong code and lets it be corrected', async () => {
    answers.set(signInPath, refused('wrongCode'))
    await openSignIn()
    const code = await askForCode()
    await userEvent.type(code, '1234')
    await press('Potwierdź e-mail')
    expect(code).toHaveAccessibleDescription('Kod ma 8 cyfr. Wpisz wszystkie.')
    expect(sentTo(signInPath)).toEqual([])

    await userEvent.type(code, '5678{Enter}')
    await vi.waitFor(() => expect(code).toHaveAccessibleDescription(/^Ten kod jest błędny/))
    expect(code).toHaveAttribute('aria-invalid', 'true')
    expect(code).toHaveFocus()
    expect(code).toHaveValue('12345678')

    answers.set(signInPath, signedIn)
    await userEvent.keyboard('{Backspace}9{Enter}')
    expect(await screen.findByText(`E-mail potwierdzony: ${email}`)).toBeVisible()
})

it('sends another code, and says when it is too soon', async () => {
    await openSignIn()
    const code = await askForCode()
    await userEvent.type(code, '1234')
    await press('Wyślij nowy kod')

    const message = await screen.findByText(/^Wysłałam nowy kod/)
    expect(message).toHaveAttribute('aria-live', 'polite')
    expect(sentTo(signInCodePath)).toEqual([{ email }, { email }])
    expect(code).toHaveValue('')
    expect(code).toHaveFocus()

    answers.set(signInCodePath, refused('tooSoon'))
    await press('Wyślij nowy kod')
    expect(await screen.findByText(/^Ostatni kod wysłałam niecałą minutę temu/)).toBeVisible()
})

it('changes the address, and accepts the last code when a new one is too soon', async () => {
    await openSignIn()
    await askForCode()
    await press('Zmień adres')
    expect(await emailField()).toHaveFocus()
    expect(await emailField()).toHaveValue(email)

    answers.set(signInCodePath, refused('tooSoon'))
    await userEvent.keyboard('{Enter}')
    expect(await codeField()).toHaveFocus()
    expect(await codeField()).toHaveAccessibleDescription(/^Ostatni kod wysłałam/)
})

describe('changing the confirmed address', () => {
    const otherEmail = 'ola@example.com'
    const name = () => screen.findByRole('textbox', { name: 'Imię' })

    async function openChange() {
        answers.set(sessionPath, signedIn)
        await openSignIn()
        expect(await screen.findByText(email)).toBeVisible()
        await userEvent.type(await name(), 'Ania')
        await press('Zmień adres')
        expect(await emailField()).toHaveFocus()
        expect(await emailField()).toHaveValue(email)
        expect(screen.queryByRole('textbox', { name: 'Imię' })).toBeNull()
    }

    it('confirms another address with a code and keeps the details', async () => {
        await openChange()
        answers.set(signInPath, () => Response.json({ email: otherEmail }))
        await userEvent.clear(await emailField())
        await userEvent.type(await emailField(), `${otherEmail}{Enter}`)
        await userEvent.type(await codeField(), '12345678{Enter}')

        expect(await name()).toHaveValue('Ania')
        expect(screen.getByText(otherEmail)).toBeVisible()
        expect(screen.queryByText(email)).toBeNull()
        expect(sentTo(signInPath)).toEqual([{ email: otherEmail, code: '12345678' }])
        expect(screen.getByRole('region', { name: 'Twoje dane' })).toHaveFocus()
    })

    it.each(['before', 'after'])('can be cancelled %s the code is sent', async (moment) => {
        await openChange()
        if (moment === 'after') {
            await userEvent.keyboard('{Enter}')
            await codeField()
        }
        await press('Anuluj')

        expect(await name()).toHaveValue('Ania')
        expect(screen.getByText(email)).toBeVisible()
        expect(screen.queryByRole('button', { name: 'Anuluj' })).toBeNull()
        expect(sentTo(signInPath)).toEqual([])
    })
})

it('can check again after a failed start', async () => {
    answers.set(sessionPath, () => new Response(null, { status: 503 }))
    await openSignIn()
    await screen.findByText('Nie udało się sprawdzić Twojego adresu e-mail.')

    answers.set(sessionPath, signedOut)
    await press('Spróbuj ponownie')
    expect(await emailField()).toBeVisible()
})

it('works in German', async () => {
    answers.set(signInPath, refused('wrongCode'))
    await openSignIn(`/de${bookingPath}`, 'Auswahl bestätigen')
    const section = within(screen.getByRole('region', { name: 'Deine Angaben' }))
    await userEvent.type(await emailField('E-Mail-Adresse'), email)
    expect(section.getByText(/^Um mit der Buchung fortzufahren/)).toBeVisible()
    await press('Code senden')

    const code = await codeField('Bestätigungscode')
    expect(section.getByText(new RegExp(`Bestätigungscode ein, den ich an ${email}`))).toBeVisible()
    await userEvent.type(code, '12345678')
    await press('E-Mail bestätigen')
    await vi.waitFor(() => expect(code).toHaveAccessibleDescription(/^Dieser Code ist falsch/))

    answers.set(signInPath, signedIn)
    await press('E-Mail bestätigen')
    expect(await section.findByText(`E-Mail bestätigt: ${email}`)).toBeVisible()
    expect(section.getByRole('textbox', { name: 'Vorname' })).toBeVisible()
})
