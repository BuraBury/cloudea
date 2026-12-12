import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App.tsx'
import i18n, { initialLanguage } from './i18n'
import de from './i18n/locales/de.json'
import pl from './i18n/locales/pl.json'

const renderPage = () =>
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  )

describe('single page', () => {
  it('lists the menu links in the order of the sections', () => {
    const { container } = renderPage()
    const menu = screen.getByRole('navigation', { name: 'Główne menu' })
    const targets = within(menu)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href')!.slice(1))
    const order = [...container.querySelectorAll('main section[id]')].map(
      (section) => section.id,
    )

    expect(order).toEqual(targets)
  })

  it('shows gallery photos large and steps through them', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: /panterką/ }))
    const viewer = screen.getByRole('dialog', { name: 'Podgląd zdjęcia' })
    expect(within(viewer).getByText('1 / 6')).toBeInTheDocument()

    await userEvent.click(
      within(viewer).getByRole('button', { name: 'Poprzednie zdjęcie' }),
    )
    expect(within(viewer).getByText('6 / 6')).toBeInTheDocument()

    await userEvent.keyboard('{ArrowRight}')
    expect(within(viewer).getByText('1 / 6')).toBeInTheDocument()

    await userEvent.click(
      within(viewer).getByRole('button', { name: 'Zamknij' }),
    )
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

const keys = (node: object, prefix = ''): string[] =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [prefix + key]
      : keys(value, `${prefix}${key}.`),
  )

describe('languages', () => {
  afterEach(async () => {
    localStorage.clear()
    await i18n.changeLanguage('pl')
  })

  it('has every text in both Polish and German', () => {
    expect(keys(de).sort()).toEqual(keys(pl).sort())
  })

  it('switches the page to German and remembers it', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'de' }))

    expect(screen.getByRole('navigation', { name: 'Hauptmenü' })).toBeVisible()
    expect(document.documentElement.lang).toBe('de')
    expect(initialLanguage(['pl-PL'])).toBe('de')
  })

  it('starts in the browser language, falling back to Polish', () => {
    expect(initialLanguage(['en-US', 'de-DE'])).toBe('de')
    expect(initialLanguage(['en-US'])).toBe('pl')
  })
})
