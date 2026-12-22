import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    bookingPath,
    freeTimesPath,
    sessionPath,
    signInCodePath,
    signInPath,
} from '../data/links.ts'
import { fakeTurnstile } from '../test/fakeTurnstile.ts'
import { renderAt } from '../test/renderAt.tsx'

const email = 'ania@example.com'
const signedOut = () => Response.json({ email: null })
const signedIn = () => Response.json({ email })
const done = () => new Response(null, { status: 204 })
const refused = (problem: string) => () => Response.json({ problem }, { status: 400 })

const answers = new Map<string, () => Response>()
const server = vi.fn<typeof fetch>()
let turnstile: ReturnType<typeof fakeTurnstile>

const sentTo = (path: string) =>
    server.mock.calls
        .filter(([called]) => called === path)
        .map(([, init]) => init?.body && JSON.parse(String(init.body)))

const emailField = () => screen.findByRole('textbox', { name: 'Adres e-mail' })
const codeField = () => screen.findByRole('textbox', { name: 'Kod potwierdzający' })
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))

async function openSignIn() {
    await renderAt(`${bookingPath}?styling=strengthening`)
    await userEvent.click(await screen.findByRole('radio', { name: '8:00' }))
    await press('Potwierdź wybór')
}

async function askForCode() {
    await userEvent.type(await emailField(), `${email}{Enter}`)
    return codeField()
}

beforeEach(() => {
    turnstile = fakeTurnstile()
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

    expect(await emailField()).not.toHaveFocus()

    const code = await askForCode()
    expect(sentTo(signInCodePath)).toEqual([{ email, token: 'token-1' }])
    expect(code).toHaveFocus()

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
    expect(sentTo(signInCodePath)).toEqual([])

    await userEvent.type(address, '@example.com')
    expect(address).toHaveAttribute('aria-invalid', 'false')
    expect(address).not.toHaveAccessibleDescription()
})

it('says why no code was sent and keeps the address', async () => {
    answers.set(signInCodePath, refused('tooMany'))
    await openSignIn()
    await userEvent.type(await emailField(), `${email}{Enter}`)

    expect(await screen.findByText('Za dużo prób. Spróbuj ponownie później.')).toBeVisible()
    expect(await emailField()).toHaveValue(email)
    expect(await emailField()).toHaveAttribute('aria-invalid', 'false')
})

describe('when the bot check fails', () => {
    const expectExplained = async () => {
        const address = await emailField()
        await vi.waitFor(() =>
            expect(address).toHaveAccessibleDescription(/^Nie udało się sprawdzić/),
        )
        expect(address).toHaveAttribute('aria-invalid', 'false')
        expect(screen.getByRole('link', { name: /^Napisz na WhatsApp/ })).toHaveAttribute(
            'href',
            expect.stringContaining('https://wa.me/'),
        )
        expect(sentTo(signInCodePath)).toEqual([])
    }

    it('offers to write to the salon and lets the client try again', async () => {
        turnstile.render.mockImplementationOnce((_, options) => {
            queueMicrotask(options['error-callback'])
            return 'widget'
        })
        await openSignIn()
        await userEvent.type(await emailField(), `${email}{Enter}`)
        await expectExplained()
        expect(turnstile.remove).toHaveBeenCalledWith('widget')

        await userEvent.keyboard('{Enter}')
        expect(await codeField()).toHaveFocus()
    })

    it('does the same when the browser blocks the check', async () => {
        vi.stubGlobal('turnstile', undefined)
        const append = vi.spyOn(document.head, 'appendChild').mockImplementation((script) => {
            queueMicrotask(() => fireEvent.error(script))
            return script
        })
        await openSignIn()
        await userEvent.type(await emailField(), `${email}{Enter}`)
        await expectExplained()
        expect(append).toHaveBeenCalledOnce()
    })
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

    expect(await screen.findByText(/^Wysłałam nowy kod/)).toBeVisible()
    expect(sentTo(signInCodePath)).toEqual([
        { email, token: 'token-1' },
        { email, token: 'token-2' },
    ])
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
