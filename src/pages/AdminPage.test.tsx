import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import {
    panelAccessPath,
    sessionPath,
    signInCodePath,
    signInPath,
    signOutPath,
} from '../data/links.ts'
import { chooseLanguage } from '../i18n/chosenLanguage.ts'
import { renderAt } from '../test/renderAt.tsx'

const email = 'ania@example.com'
const empty = (status: number) => () => new Response(null, { status })
const signedIn = () => Response.json({ email })

const answers = new Map<string, () => Response>()
const heading = (name: string) => screen.findByRole('heading', { level: 1, name })
const field = (name: string) => screen.findByRole('textbox', { name })

beforeEach(() => {
    answers
        .set(sessionPath, () => Response.json({ email: null }))
        .set(signInCodePath, empty(204))
        .set(signInPath, signedIn)
        .set(signOutPath, empty(204))
        .set(panelAccessPath, empty(204))
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (path) => answers.get(String(path))!())
})

afterEach(() => {
    vi.restoreAllMocks()
})

it('opens after signing in and closes after signing out', async () => {
    await renderAt('/admin')
    await userEvent.type(await field('Adres e-mail'), `${email}{Enter}`)
    expect(await heading('Logowanie')).toBeVisible()
    await userEvent.type(await field('Kod potwierdzający'), '12345678')
    await userEvent.click(screen.getByRole('button', { name: 'Zaloguj się' }))
    expect(await heading('Panel')).toBeVisible()
    expect(screen.getByText(`Zalogowano jako ${email}`)).toBeVisible()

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
    expect(screen.getByText(`Zalogowano jako ${email}`)).toBeVisible()
})

it.each([
    [403, 'Ten adres nie ma dostępu do panelu.'],
    [503, 'Nie udało się sprawdzić dostępu. Odśwież stronę.'],
])('stays closed after the answer %i', async (status, message) => {
    answers.set(sessionPath, signedIn).set(panelAccessPath, empty(status))
    await renderAt('/admin')

    expect(await screen.findByText(message)).toBeVisible()
    expect(await heading('Logowanie')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Wyloguj się' })).toBeVisible()
})

it('asks to sign in again when the session has ended', async () => {
    answers.set(sessionPath, signedIn).set(panelAccessPath, empty(401))
    await renderAt('/admin')
    expect(await field('Adres e-mail')).toBeVisible()
})

it('stays Polish after German was chosen', async () => {
    chooseLanguage('de')
    await renderAt('/admin')
    expect(await field('Adres e-mail')).toBeVisible()
    expect(document.documentElement).toHaveAttribute('lang', 'pl')
})
