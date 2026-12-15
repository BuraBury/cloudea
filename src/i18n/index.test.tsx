import { RouterProvider } from '@tanstack/react-router'
import { act, cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'
import { renderAt, routerAt } from '../test/renderAt.tsx'
import { rememberLanguage } from './index.ts'
import de from './locales/de.json'
import pl from './locales/pl.json'

const keys = (node: object, prefix = ''): string[] =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [prefix + key]
      : keys(value, `${prefix}${key}.`),
  )

const setBrowserLanguages = (...languages: string[]) =>
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages)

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
  [['en-US', 'de-DE'], 'de', 'Leistungen'],
  [['pl-PL', 'de'], 'pl', 'Usługi'],
  [['en-US'], 'pl', 'Usługi'],
])(
  'opens for a browser set to %j in the language %s',
  async (browserLanguages, language, services) => {
    setBrowserLanguages(...browserLanguages)
    await renderAt('/')

    expect(await screen.findByRole('region', { name: services })).toBeVisible()
    expect(document.documentElement).toHaveAttribute('lang', language)
  },
)

it('switches the page to German and opens in German next time', async () => {
  setBrowserLanguages('pl-PL')
  await renderAt('/')
  await userEvent.click(screen.getByRole('button', { name: 'de' }))

  expect(screen.getByRole('region', { name: 'Leistungen' })).toBeVisible()
  expect(document.documentElement).toHaveAttribute('lang', 'de')

  cleanup()
  await renderAt('/')
  expect(
    await screen.findByRole('region', { name: 'Leistungen' }),
  ).toBeVisible()
})

it('follows a language chosen on another page when the visitor comes back', async () => {
  setBrowserLanguages('de-DE')
  await renderAt('/')
  await userEvent.click(screen.getByRole('button', { name: 'pl' }))
  expect(screen.getByRole('region', { name: 'Usługi' })).toBeVisible()

  rememberLanguage('de')
  act(() => {
    window.dispatchEvent(
      new PageTransitionEvent('pageshow', { persisted: true }),
    )
  })

  expect(screen.getByRole('region', { name: 'Leistungen' })).toBeVisible()
  expect(document.documentElement).toHaveAttribute('lang', 'de')
})

it('shows a German visitor the prerendered Polish page, then switches it to German', async () => {
  setBrowserLanguages('de-DE')
  openPrerendered(
    renderToString(<RouterProvider router={await routerAt('/')} />),
  )
  expect(screen.getByRole('region', { name: 'Usługi' })).toBeVisible()

  const onRecoverableError = vi.fn()
  const router = await routerAt('/')
  const root = await act(async () =>
    hydrateRoot(document, <RouterProvider router={router} />, {
      onRecoverableError,
    }),
  )

  expect(
    await screen.findByRole('region', { name: 'Leistungen' }),
  ).toBeVisible()
  expect(document.documentElement).toHaveAttribute('lang', 'de')
  expect(onRecoverableError).not.toHaveBeenCalled()

  act(() => root.unmount())
})
