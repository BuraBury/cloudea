import { RouterProvider } from '@tanstack/react-router'
import { act, screen } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'
import { renderAt, routerAt } from '../test/renderAt.tsx'
import { setBrowserLanguages } from '../test/setBrowserLanguages.ts'
import de from './locales/de.json'
import pl from './locales/pl.json'

const keys = (node: object, prefix = ''): string[] =>
    Object.entries(node).flatMap(([key, value]) =>
        typeof value === 'string' ? [prefix + key] : keys(value, `${prefix}${key}.`),
    )

const openPrerendered = (html: string) => {
    const page = new DOMParser().parseFromString(html, 'text/html')
    document.documentElement.lang = page.documentElement.lang
    document.head.innerHTML = page.head.innerHTML
    document.body.innerHTML = page.body.innerHTML
}

afterEach(() => {
    vi.restoreAllMocks()
})

it('has every text in both Polish and German', () => {
    expect(keys(de).sort()).toEqual(keys(pl).sort())
})

it.each([
    ['/', 'de-DE', 'pl', 'Usługi'],
    ['/de', 'pl-PL', 'de', 'Leistungen'],
])(
    'keeps %s in the language of its address in a browser set to %s',
    async (path, browserLanguage, language, services) => {
        setBrowserLanguages(browserLanguage)
        openPrerendered(renderToString(<RouterProvider router={await routerAt(path)} />))
        const onRecoverableError = vi.fn()
        const router = await routerAt(path)
        const root = await act(async () =>
            hydrateRoot(document, <RouterProvider router={router} />, {
                onRecoverableError,
            }),
        )

        expect(document.documentElement).toHaveAttribute('lang', language)
        expect(screen.getByRole('region', { name: services })).toBeVisible()
        expect(onRecoverableError).not.toHaveBeenCalled()

        act(() => root.unmount())
    },
)

it('leaves German only through the language switcher', async () => {
    await renderAt('/de')
    const polishLinks = screen
        .getAllByRole('link')
        .filter((link) => /^\/(?!de\b)/.test(link.getAttribute('href')!))

    expect(polishLinks).toEqual([screen.getByRole('link', { name: 'pl' })])
})
