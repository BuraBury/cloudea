import { cleanup, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { serviceCategories } from '../data/services.ts'
import { renderAt } from '../test/renderAt.tsx'

beforeEach(() => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json({ starts: [] }))
})

afterEach(() => {
    vi.restoreAllMocks()
})

const everyService = serviceCategories.flatMap(({ items }) => items.map(({ id }) => id)).length

const serviceLinks = () =>
    [...document.querySelectorAll('#uslugi li > a[href*="?"]')].map((link) =>
        link.getAttribute('href'),
    )

async function openFromPriceList(name: RegExp) {
    await renderAt('/')
    const href = screen.getByRole('link', { name }).getAttribute('href')!
    cleanup()
    await renderAt(href)
}

it.each(['', '/de'])('lists every service at "%s" as a link to booking', async (prefix) => {
    await renderAt(prefix || '/')
    const links = serviceLinks()
    expect(new Set(links).size).toBe(everyService)
    for (const link of links) expect(link).toMatch(new RegExp(`^${prefix}/rezerwacja\\?`))
})

it.each([
    [/^Uzupełnienie/, 'radio', /^Uzupełnienie/, 'Wybierz długość: S, M lub L.'],
    [/^Rekonstrukcja/, 'radio', /^Rekonstrukcja/, /cena: 180 zł/],
    [/^Aura/, 'checkbox', /^Aura/, /cena: 150 zł/],
    [/^Zdjęcie stylizacji/, 'checkbox', /^Zdjęcie stylizacji/, /cena: 50 zł/],
    [/^Hybryda bez/, 'radio', /^Hybryda bez/, /cena: 130 zł/],
])('opens booking with %s selected', async (name, role, choice, summary) => {
    await openFromPriceList(name)
    expect(screen.getByRole(role, { name: choice })).toBeChecked()
    expect(screen.getByRole('status')).toHaveTextContent(summary)
})

it.each([
    [/^Proste/, /cena: 132,50 zł/],
    [/^Naprawa/, /cena: 20 zł/],
])('opens booking with one of %s', async (name, summary) => {
    await openFromPriceList(name)
    expect(screen.getByRole('spinbutton', { name })).toHaveValue(1)
    expect(screen.getByRole('status')).toHaveTextContent(summary)
})
