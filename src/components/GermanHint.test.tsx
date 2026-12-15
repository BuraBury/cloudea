import { cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { renderAt } from '../test/renderAt.tsx'
import { setBrowserLanguages } from '../test/setBrowserLanguages.ts'

const hint = () => screen.queryByRole('link', { name: /auf Deutsch/ })

afterEach(() => {
    vi.restoreAllMocks()
})

it('points German browsers on the Polish page to the German one', async () => {
    setBrowserLanguages('en-US', 'de-DE', 'pl')
    await renderAt('/')
    expect(hint()).toHaveAttribute('href', '/de')
})

it.each([
    ['the browser prefers Polish', '/', ['pl-PL', 'de']],
    ['the browser knows neither language', '/', ['en-US']],
    ['the page is already German', '/de', ['de-DE']],
])('stays away when %s', async (_, path, browserLanguages) => {
    setBrowserLanguages(...browserLanguages)
    await renderAt(path)
    expect(hint()).toBeNull()
})

it('stays closed on the next visit', async () => {
    setBrowserLanguages('de-DE')
    await renderAt('/')
    await userEvent.click(screen.getByRole('button', { name: 'Schließen' }))
    expect(hint()).toBeNull()

    cleanup()
    await renderAt('/')
    expect(hint()).toBeNull()
})

it('stays away from a visitor who followed it and switched back', async () => {
    setBrowserLanguages('de-DE')
    await renderAt('/')
    await userEvent.click(hint()!)
    expect(await screen.findByRole('region', { name: 'Leistungen' })).toBeVisible()

    await userEvent.click(screen.getByRole('link', { name: 'pl' }))
    expect(await screen.findByRole('region', { name: 'Usługi' })).toBeVisible()
    expect(hint()).toBeNull()
})
