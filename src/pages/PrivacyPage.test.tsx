import { cleanup, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { booksyUrls, bookingPath, business, privacyPath } from '../data/links.ts'
import { renderAt } from '../test/renderAt.tsx'

const booking = vi.hoisted(() => ({ isPublic: false }))

vi.mock('../data/links.ts', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../data/links.ts')>()),
    get bookingIsPublic() {
        return booking.isPublic
    },
}))

afterEach(() => {
    booking.isPublic = false
    vi.unstubAllEnvs()
})

it('opens an email to the salon', async () => {
    await renderAt(privacyPath)
    for (const link of screen.getAllByRole('link', { name: business.email })) {
        expect(link).toHaveAttribute('href', `mailto:${business.email}`)
    }
})

it('is linked online only once booking is public', async () => {
    const addresses = () =>
        screen
            .queryAllByRole('link', { name: 'Polityka prywatności' })
            .map((link) => link.getAttribute('href'))
    vi.stubEnv('DEV', false)
    await renderAt('/')
    expect(addresses()).toEqual([])

    cleanup()
    booking.isPublic = true
    await renderAt('/')
    expect(addresses()).toEqual([privacyPath, privacyPath])
})

it('leads to Booksy instead of booking until booking is public', async () => {
    const bookingLinks = () => document.querySelectorAll(`a[href^="${bookingPath}"]`)
    const booksyLinks = () => screen.queryAllByRole('link', { name: /^Umów wizytę/ })
    vi.stubEnv('DEV', false)
    await renderAt('/')
    expect(bookingLinks()).toHaveLength(0)
    expect(booksyLinks().map((link) => link.getAttribute('href'))).toEqual([
        booksyUrls.pl,
        booksyUrls.pl,
    ])

    cleanup()
    booking.isPublic = true
    await renderAt('/')
    expect(bookingLinks().length).toBeGreaterThan(2)
})

it('lets search engines index booking once it is public', async () => {
    const robots = () => document.querySelector('[name=robots]')
    await renderAt(bookingPath)
    expect(robots()).toHaveAttribute('content', 'noindex')

    cleanup()
    booking.isPublic = true
    await renderAt(bookingPath)
    expect(robots()).toBeNull()
})
