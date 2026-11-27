import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import App from './App.tsx'
import { storedTheme } from './lib/theme.ts'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

const bookingDialog = () =>
  screen.queryByRole('dialog', { name: 'Umów wizytę' })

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

  it('opens one price category at a time', async () => {
    renderAt('/')
    const pedicure = screen.getByRole('button', { name: /Pedicure/ })
    expect(screen.queryByRole('heading', { name: /podeszwy \+/ })).toBeNull()

    await userEvent.click(pedicure)

    expect(pedicure).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByRole('heading', { name: /podeszwy \+ hybryda/ }),
    ).toBeVisible()
    expect(screen.queryByRole('heading', { name: /Rekonstrukcja/ })).toBeNull()
  })

  it('opens booking over the page and closes it again', async () => {
    renderAt('/')
    expect(bookingDialog()).toBeNull()

    await userEvent.click(
      screen.getAllByRole('link', { name: 'Umów wizytę' })[0],
    )
    expect(bookingDialog()).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Zamknij' }))
    expect(bookingDialog()).toBeNull()
  })

  it('can be closed when booking is opened directly by address', async () => {
    renderAt('/rezerwacja')
    await userEvent.click(screen.getByRole('button', { name: 'Zamknij' }))
    expect(bookingDialog()).toBeNull()
  })

  it('switches the theme from the header and remembers it', async () => {
    renderAt('/')
    const toggle = screen.getByRole('switch', { name: 'Ciemny motyw' })
    expect(toggle).not.toBeChecked()

    await userEvent.click(toggle)

    expect(toggle).toBeChecked()
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(storedTheme()).toBe('dark')
  })

  it('shows a not-found page for unknown addresses', () => {
    renderAt('/nie-ma-takiej-strony')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Nie znaleziono strony',
    )
  })
})
