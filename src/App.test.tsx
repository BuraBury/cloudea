import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App.tsx'
import { booksyUrl, facebookUrl, instagramUrl } from './data/links.ts'
import i18n, { initialLanguage } from './i18n'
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
    expect(
      within(screen.getByRole('banner')).getByRole('link', {
        name: 'Umów wizytę',
      }),
    ).toHaveAttribute('href', booksyUrl)
  })

  it('lists the services with their prices', () => {
    renderAt('/')
    const services = screen.getByRole('region', { name: 'Usługi' })
    const row = (name: string) => within(services).getByText(name).closest('li')

    expect(row('Pyłek')).toHaveTextContent(/\d+ zł$/)
    expect(row('Pozostałe zdobienia')).toHaveTextContent(
      /od \d+ zł \/ paznokieć$/,
    )
    expect(row('Przedłużenie żelowe, odnowa')).toHaveTextContent(
      /Długość S: \d+ zł, Długość M: \d+ zł, Długość L: \d+ zł$/,
    )
  })

  it('introduces Klaudia with a photo', () => {
    renderAt('/')
    const about = screen.getByRole('region', { name: 'Poznajmy się' })

    expect(within(about).getByText(/Mam na imię Klaudia/)).toBeVisible()
    expect(within(about).getByRole('img')).toHaveAccessibleName(/Stylistka/)
  })

  it('shows gallery photos large and steps through them', async () => {
    renderAt('/')
    const gallery = screen.getByRole('region', { name: 'Wybrane stylizacje' })
    await userEvent.click(
      within(gallery).getByRole('button', { name: /panterkę/ }),
    )
    const viewer = within(
      screen.getByRole('dialog', { name: 'Podgląd zdjęcia' }),
    )
    expect(viewer.getByText('1 / 10')).toBeInTheDocument()

    await userEvent.click(
      viewer.getByRole('button', { name: 'Poprzednie zdjęcie' }),
    )
    expect(viewer.getByText('10 / 10')).toBeInTheDocument()

    await userEvent.keyboard('{ArrowRight}')
    expect(viewer.getByText('1 / 10')).toBeInTheDocument()

    await userEvent.click(viewer.getByRole('button', { name: 'Zamknij' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows the address with booking and social links', () => {
    renderAt('/')
    const contact = within(
      screen.getByRole('region', { name: 'Do zobaczenia w studiu' }),
    )
    const link = (name: RegExp) => contact.getByRole('link', { name })

    expect(contact.getByRole('group')).toHaveTextContent(
      'Armii Krajowej 9659-900 Zgorzelec',
    )
    expect(link(/Umów wizytę/)).toHaveAttribute('href', booksyUrl)
    expect(link(/Instagram/)).toHaveAttribute('href', instagramUrl)
    expect(link(/Facebook/)).toHaveAttribute('href', facebookUrl)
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

    expect(
      within(screen.getByRole('banner')).getByRole('link', {
        name: 'Termin buchen',
      }),
    ).toBeVisible()
    expect(document.documentElement.lang).toBe('de')
    expect(initialLanguage(['pl-PL'])).toBe('de')
  })

  it('starts in the browser language, falling back to Polish', () => {
    expect(initialLanguage(['en-US', 'de-DE'])).toBe('de')
    expect(initialLanguage(['en-US'])).toBe('pl')
  })
})
