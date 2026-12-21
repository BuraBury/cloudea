import { screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { hydratePrerendered } from '../test/hydratePrerendered.tsx'
import { renderAt } from '../test/renderAt.tsx'
import { setBrowserLanguages } from '../test/setBrowserLanguages.ts'
import de from './locales/de.json'
import pl from './locales/pl.json'

const keys = (node: object, prefix = ''): string[] =>
    Object.entries(node).flatMap(([key, value]) =>
        typeof value === 'string' ? [prefix + key] : keys(value, `${prefix}${key}.`),
    )

const withoutPluralForm = (key: string) => key.replace(/_(one|few|many|other)$/, '')

const texts = (locale: object) => [...new Set(keys(locale).map(withoutPluralForm))].sort()

afterEach(() => {
    vi.restoreAllMocks()
})

it('has every text in both Polish and German', () => {
    expect(texts(de)).toEqual(texts(pl))
})

it.each([
    ['/', 'de-DE', 'pl', 'Usługi'],
    ['/de', 'pl-PL', 'de', 'Leistungen'],
])(
    'keeps %s in the language of its address in a browser set to %s',
    async (path, browserLanguage, language, services) => {
        setBrowserLanguages(browserLanguage)
        const { onRecoverableError, unmount } = await hydratePrerendered(path)

        expect(document.documentElement).toHaveAttribute('lang', language)
        expect(screen.getByRole('region', { name: services })).toBeVisible()
        expect(onRecoverableError).not.toHaveBeenCalled()

        unmount()
    },
)

it('leaves German only through the language switcher', async () => {
    await renderAt('/de')
    const polishLinks = screen
        .getAllByRole('link')
        .filter((link) => /^\/(?!de\b)/.test(link.getAttribute('href')!))

    expect(polishLinks).toEqual([screen.getByRole('link', { name: 'pl' })])
})
