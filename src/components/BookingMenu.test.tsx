import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import { booksyUrls } from '../data/links.ts'
import de from '../i18n/locales/de.json'
import pl from '../i18n/locales/pl.json'
import { renderPart } from '../test/renderAt.tsx'
import BookingMenu from './BookingMenu.tsx'

// jsdom cannot open popovers, so everything in the menu counts as hidden.
const hidden = true
const hidePopover = vi.fn()

beforeEach(() => {
    hidePopover.mockClear()
    HTMLElement.prototype.hidePopover = hidePopover
})

it('opens from the booking button', () => {
    renderPart(<BookingMenu />)

    const button = screen.getByRole('button', { name: 'Umów wizytę' })
    const menu = document.querySelector('[popover="auto"]')!

    expect(button).toHaveAttribute('popovertarget', menu.id)
})

it.each([
    ['/', booksyUrls.pl, pl.booking.whatsappMessage],
    ['/de', booksyUrls.de, de.booking.whatsappMessage],
])('books in the language of %s', (path, booksyUrl, message) => {
    renderPart(<BookingMenu />, path)

    const [booksy, whatsapp] = screen.getAllByRole<HTMLAnchorElement>('link', {
        hidden,
    })

    expect(booksy).toHaveAttribute('href', booksyUrl)
    expect(new URL(whatsapp.href).searchParams.get('text')).toBe(message)
})

it.each([
    ['Booksy is chosen', 'link', /Booksy/],
    ['WhatsApp is chosen', 'link', /WhatsApp/],
    ['the close button is pressed', 'button', 'Zamknij'],
])('closes when %s', async (_, role, name) => {
    renderPart(<BookingMenu />)

    await userEvent.click(screen.getByRole(role, { name, hidden }))

    expect(hidePopover).toHaveBeenCalledOnce()
})
