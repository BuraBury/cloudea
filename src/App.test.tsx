import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import App from './App.tsx'
import { booksyUrl } from './data/links.ts'
import { initialLanguage } from './i18n'
import de from './i18n/locales/de.json'
import pl from './i18n/locales/pl.json'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

describe('pages', () => {
  it('names the studio in the hero', () => {
    renderAt('/')
    expect(
      screen.getByRole('heading', { name: 'Cloudea Nail Studio' }),
    ).toBeInTheDocument()
  })

  it('links the navbar button to Booksy', () => {
    renderAt('/')
    expect(screen.getByRole('link', { name: 'Umów wizytę' })).toHaveAttribute(
      'href',
      booksyUrl,
    )
  })

  it('links back home from an unknown address', () => {
    renderAt('/nope')
    expect(screen.getByRole('link')).toHaveAttribute('href', '/')
  })
})

const keys = (node: object, prefix = ''): string[] =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [prefix + key]
      : keys(value, `${prefix}${key}.`),
  )

describe('languages', () => {
  it('has every text in both Polish and German', () => {
    expect(keys(de).sort()).toEqual(keys(pl).sort())
  })

  it('starts in the browser language, falling back to Polish', () => {
    expect(initialLanguage(['en-US', 'de-DE'])).toBe('de')
    expect(initialLanguage(['en-US'])).toBe('pl')
  })
})
