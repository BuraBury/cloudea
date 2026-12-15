import { RouterProvider } from '@tanstack/react-router'
import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { carePath, policyPath } from '../data/links.ts'
import { chooseLanguage } from '../i18n/chosenLanguage.ts'
import de from '../i18n/locales/de.json'
import { renderAt, routerAt } from '../test/renderAt.tsx'

it.each([
    ['/', '/', '/de'],
    ['/de', '/', '/de'],
    [carePath, carePath, `/de${carePath}`],
    [`/de${policyPath}`, policyPath, `/de${policyPath}`],
])('links %s to the same page in both languages', async (path, polish, german) => {
    await renderAt(path)
    const links = within(screen.getByRole('group', { name: /Język|Sprache/ }))

    expect(links.getByRole('link', { name: 'pl' })).toHaveAttribute('href', polish)
    expect(links.getByRole('link', { name: 'de' })).toHaveAttribute('href', german)
    expect(links.getByRole('link', { current: 'page' })).toHaveAttribute('href', path)
})

it('goes back to the previous page in the language chosen since', async () => {
    const router = await routerAt('/')
    render(<RouterProvider router={router} />, { container: document })
    await act(async () => router.history.push(carePath))

    await userEvent.click(await screen.findByRole('link', { name: 'de' }))
    expect(await screen.findByRole('heading', { name: /zwischen den Terminen/ })).toBeVisible()
    expect(document.documentElement).toHaveAttribute('lang', 'de')
    expect(document.title).toBe(de.meta.care.title)

    await act(async () => router.history.back())
    expect(await screen.findByRole('region', { name: 'Leistungen' })).toBeVisible()
    expect(router.history.location.pathname).toBe('/de')
})

it('opens in the chosen language on the next visit, until the visitor changes it', async () => {
    await renderAt('/')
    await userEvent.click(screen.getByRole('link', { name: 'de' }))
    expect(await screen.findByRole('region', { name: 'Leistungen' })).toBeVisible()

    cleanup()
    await renderAt('/')
    expect(await screen.findByRole('region', { name: 'Leistungen' })).toBeVisible()

    await userEvent.click(screen.getByRole('link', { name: 'pl' }))
    expect(await screen.findByRole('region', { name: 'Usługi' })).toBeVisible()

    cleanup()
    await renderAt('/')
    expect(await screen.findByRole('region', { name: 'Usługi' })).toBeVisible()
})

it('switches a page the back button restores to the language chosen since', async () => {
    await renderAt('/')
    chooseLanguage('de')
    act(() => {
        dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
    })

    expect(await screen.findByRole('region', { name: 'Leistungen' })).toBeVisible()
})

it('keeps a German address German for a visitor who never chose a language', async () => {
    await renderAt('/de')
    expect(screen.getByRole('region', { name: 'Leistungen' })).toBeVisible()
    cleanup()
    await renderAt('/')
    expect(screen.getByRole('region', { name: 'Usługi' })).toBeVisible()
})
