import { screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { bookingPath, booksyUrls, policyPath } from '../data/links.ts'
import de from '../i18n/locales/de.json'
import pl from '../i18n/locales/pl.json'
import { renderPart } from '../test/renderAt.tsx'
import Contact from './Contact.tsx'

it.each([
    ['/', booksyUrls.pl, pl.booking.whatsappMessage],
    ['/de', booksyUrls.de, de.booking.whatsappMessage],
])('leads to Booksy and WhatsApp in the language of %s', (path, booksyUrl, message) => {
    renderPart(<Contact />, path)
    const whatsapp = screen.getByRole<HTMLAnchorElement>('link', { name: /WhatsApp/ })

    expect(screen.getByRole('link', { name: /Booksy/ })).toHaveAttribute('href', booksyUrl)
    expect(new URL(whatsapp.href).searchParams.get('text')).toBe(message)
})

it.each([
    ['/', 'Umów wizytę', bookingPath],
    ['/de', 'Termin buchen', `/de${bookingPath}`],
])('offers the booking page first on %s', (path, name, href) => {
    renderPart(<Contact />, path)
    const [first] = screen.getAllByRole('link')
    expect(first).toHaveAccessibleName(name)
    expect(first).toHaveAttribute('href', href)
    expect(first).not.toHaveAttribute('target')
})

it.each([
    ['/', 'Regulamin', policyPath],
    ['/de', 'AGB (auf Polnisch)', `/de${policyPath}`],
])('links the salon policy on %s', (path, name, href) => {
    renderPart(<Contact />, path)
    expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
})
