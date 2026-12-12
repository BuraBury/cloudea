import { render, screen, waitFor, within } from '@testing-library/react'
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

describe('single page', () => {
  it('has every menu link pointing at a section on the page', () => {
    const { container } = renderAt('/')
    const menu = screen.getByRole('navigation', { name: 'Główne menu' })
    const links = within(menu).getAllByRole('link')

    expect(links).toHaveLength(4)
    for (const link of links) {
      expect(container.querySelector(link.getAttribute('href')!)).not.toBeNull()
    }
  })

  it('lists the menu links in the order of the sections', () => {
    const { container } = renderAt('/')
    const menu = screen.getByRole('navigation', { name: 'Główne menu' })
    const targets = within(menu)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href')!.slice(1))
    const order = [...container.querySelectorAll('main section[id]')].map(
      (section) => section.id,
    )

    expect(targets).toEqual(['uslugi', 'galeria', 'o-mnie', 'kontakt'])
    expect(order).toEqual(['start', ...targets])
  })

  it('shows the whole price list at once', () => {
    renderAt('/')
    const prices = screen.getByRole('region', { name: 'Usługi' })

    for (const name of Object.values(pl.services.category)) {
      expect(
        within(prices).getByRole('heading', { level: 3, name }),
      ).toBeInTheDocument()
    }
    expect(
      within(prices).getByText('Opracowanie podeszwy + hybryda').closest('li'),
    ).toHaveTextContent(/170\s*zł/)
  })

  it('sends every booking button to Booksy', () => {
    // The pinned button shows only once the hero is scrolled away.
    const scrolled = vi
      .spyOn(window, 'scrollY', 'get')
      .mockReturnValue(window.innerHeight)
    renderAt('/')
    const buttons = screen.getAllByRole('link', { name: 'Umów wizytę' })
    scrolled.mockRestore()

    expect(buttons.length).toBeGreaterThan(1)
    for (const button of buttons) {
      expect(button).toHaveAttribute(
        'href',
        'https://booksy.com/pl-pl/dl/show-business/367646',
      )
      expect(button).toHaveAttribute('target', '_blank')
    }
  })

  it('shows gallery photos large and steps through them', async () => {
    renderAt('/')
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
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('shows a not-found page for unknown addresses', () => {
    renderAt('/nie-ma-takiej-strony')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Nie znaleziono strony',
    )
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
    renderAt('/')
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
