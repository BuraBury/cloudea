import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { booksyUrl, whatsappLink } from '../data/links.ts'
import i18n from '../i18n'
import BookingMenu from './BookingMenu.tsx'

// jsdom cannot open popovers, so everything in the menu counts as hidden.
const hidden = true
const hidePopover = vi.fn()

beforeEach(() => {
  hidePopover.mockClear()
  HTMLElement.prototype.hidePopover = hidePopover
})

afterEach(async () => {
  await i18n.changeLanguage('pl')
})

it('opens from the booking button', () => {
  render(<BookingMenu />)

  const button = screen.getByRole('button', { name: 'Umów wizytę' })
  const menu = document.querySelector('[popover="auto"]')!

  expect(button).toHaveAttribute('popovertarget', menu.id)
})

it.each([
  [
    'pl',
    'Zarezerwuj na Booksy Wybierz wolny termin online (otwiera się w nowej karcie)',
    'Napisz na WhatsApp Zapytaj i ustal termin (otwiera się w nowej karcie)',
    'Dzień dobry, chcę umówić wizytę.',
  ],
  [
    'de',
    'Bei Booksy buchen Freien Termin online wählen (öffnet in neuem Tab)',
    'Per WhatsApp schreiben Fragen und Termin klären (öffnet in neuem Tab)',
    'Guten Tag, ich möchte einen Termin buchen.',
  ],
])(
  'offers Booksy and WhatsApp in %s',
  async (lng, booksy, whatsapp, message) => {
    await i18n.changeLanguage(lng)
    render(<BookingMenu />)

    const links = screen.getAllByRole('link', { hidden })

    expect(links).toHaveLength(2)
    expect(links[0]).toHaveAccessibleName(booksy)
    expect(links[0]).toHaveAttribute('href', booksyUrl)
    expect(links[1]).toHaveAccessibleName(whatsapp)
    expect(links[1]).toHaveAttribute('href', whatsappLink(message))
  },
)

it.each([
  ['Booksy is chosen', 'link', /Booksy/],
  ['WhatsApp is chosen', 'link', /WhatsApp/],
  ['the close button is pressed', 'button', 'Zamknij'],
])('closes when %s', async (_, role, name) => {
  render(<BookingMenu />)

  await userEvent.click(screen.getByRole(role, { name, hidden }))

  expect(hidePopover).toHaveBeenCalledOnce()
})
