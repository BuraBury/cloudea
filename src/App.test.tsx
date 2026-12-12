import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App.tsx'
import i18n, { initialLanguage } from './i18n'
import de from './i18n/locales/de.json'
import pl from './i18n/locales/pl.json'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

const keys = (node: object, prefix = ''): string[] =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [prefix + key]
      : keys(value, `${prefix}${key}.`),
  )

it('links back home from an unknown address', () => {
  renderAt('/nope')
  expect(screen.getByRole('link')).toHaveAttribute('href', '/')
})

describe('languages', () => {
  afterEach(async () => {
    vi.restoreAllMocks()
    localStorage.clear()
    await i18n.changeLanguage('pl')
  })

  it('has every text in both Polish and German', () => {
    expect(keys(de).sort()).toEqual(keys(pl).sort())
  })

  it('switches the page to German and remembers it', async () => {
    renderAt('/')
    await userEvent.click(screen.getByRole('button', { name: 'de' }))

    expect(screen.getByRole('region', { name: 'Leistungen' })).toBeVisible()
    expect(document.documentElement.lang).toBe('de')
    expect(initialLanguage(['pl-PL'])).toBe('de')
  })

  it('starts in the browser language, falling back to Polish', () => {
    expect(initialLanguage(['en-US', 'de-DE'])).toBe('de')
    expect(initialLanguage(['en-US'])).toBe('pl')
  })

  it('uses the browser language when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    expect(initialLanguage(['de-DE'])).toBe('de')
  })
})
