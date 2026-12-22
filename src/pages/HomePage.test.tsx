import { cleanup, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { renderAt } from '../test/renderAt.tsx'

beforeEach(() => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json({ starts: [] }))
})

afterEach(() => {
    vi.restoreAllMocks()
})

async function openFromPriceList(name: RegExp) {
    await renderAt('/')
    const href = screen.getByRole('link', { name }).getAttribute('href')!
    cleanup()
    await renderAt(href)
}

it.each([
    [/^Aura/, 'checkbox', /cena: 150 zł/],
    [/^Zdjęcie stylizacji/, 'checkbox', /cena: 50 zł/],
    [/^Hybryda bez/, 'checkbox', /cena: 130 zł/],
])('opens booking with %s selected', async (name, role, summary) => {
    await openFromPriceList(name)
    expect(screen.getByRole(role, { name })).toBeChecked()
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
