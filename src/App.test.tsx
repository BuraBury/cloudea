import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import App from './App.tsx'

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

  it('sends every booking button to Booksy', () => {
    renderAt('/')
    const buttons = screen.getAllByRole('link', { name: 'Umów wizytę' })

    expect(buttons.length).toBeGreaterThan(1)
    for (const button of buttons) {
      expect(button).toHaveAttribute(
        'href',
        'https://booksy.com/pl-pl/dl/show-business/367646',
      )
      expect(button).toHaveAttribute('target', '_blank')
    }
  })

  it('links to the studio on Instagram', () => {
    renderAt('/')
    expect(screen.getByRole('link', { name: /Instagram/ })).toHaveAttribute(
      'href',
      'https://www.instagram.com/cloudea_nails/',
    )
  })

  it('links to the studio on Facebook', () => {
    renderAt('/')
    expect(screen.getByRole('link', { name: /Facebook/ })).toHaveAttribute(
      'href',
      'https://www.facebook.com/people/Cloudea-nail-studio/61595852429050/',
    )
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
