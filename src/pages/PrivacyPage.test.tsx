import { screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { bookingPath, business, carePath, policyPath, privacyPath } from '../data/links.ts'
import de from '../i18n/locales/de.json'
import pl from '../i18n/locales/pl.json'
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

const languages = [
    {
        prefix: '',
        name: 'Polityka prywatności',
        heading: pl.privacy.heading,
        contentsName: 'Spis treści',
        policy: 'Regulamin',
    },
    {
        prefix: '/de',
        name: 'Datenschutzerklärung',
        heading: de.privacy.heading,
        contentsName: 'Inhaltsverzeichnis',
        policy: 'AGB (auf Polnisch)',
    },
]

const robots = () => document.querySelector('[name=robots]')?.getAttribute('content')

it.each(languages)(
    'links every entry in the contents of "$name" to its section',
    async ({ prefix, heading, contentsName }) => {
        await renderAt(prefix + privacyPath)
        expect(screen.getByRole('heading', { level: 1, name: heading })).toBeVisible()
        const contents = screen.getByRole('navigation', { name: contentsName })
        const links = within(contents).getAllByRole('link')

        expect(links).toHaveLength(screen.getAllByRole('heading', { level: 2 }).length)
        for (const link of links) {
            const section = screen.getByRole('region', { name: link.textContent })
            expect(link).toHaveAttribute('href', `#${section.id}`)
        }
    },
)

it.each(languages)(
    'reads "$name" out in the language of the page',
    async ({ prefix, contentsName }) => {
        await renderAt(prefix + privacyPath)
        const contents = screen.getByRole('navigation', { name: contentsName })
        const parts = [
            screen.getByRole('heading', { level: 1 }),
            within(contents).getByRole('list'),
            screen.getAllByRole('region')[0],
        ]

        for (const part of parts) {
            expect(part.closest('[lang]')).toBe(document.documentElement)
        }
    },
)

it.each(languages)('opens an email to the salon from "$name"', async ({ prefix }) => {
    await renderAt(prefix + privacyPath)
    for (const link of screen.getAllByRole('link', { name: business.email })) {
        expect(link).toHaveAttribute('href', `mailto:${business.email}`)
    }
})

it.each(
    ['', carePath, policyPath, bookingPath, '/nope'].flatMap((path) => [path || '/', `/de${path}`]),
)('is not linked online from %s while booking is hidden', async (path) => {
    vi.stubEnv('DEV', false)
    await renderAt(path)
    const addresses = screen
        .getAllByRole('link', { hidden: true })
        .map((link) => link.getAttribute('href'))

    expect(addresses.join(' ')).not.toContain(privacyPath)
})

it('is linked on localhost while booking is hidden', async () => {
    await renderAt('/')
    const links = screen.getAllByRole('link', { name: 'Polityka prywatności' })
    expect(links.map((link) => link.getAttribute('href'))).toEqual([privacyPath, privacyPath])
})

it.each(languages)(
    'links "$name" next to the salon policy once booking is public',
    async ({ prefix, name, policy }) => {
        booking.isPublic = true
        vi.stubEnv('DEV', false)
        await renderAt(prefix || '/')
        const services = document.getElementById('uslugi')!
        const note = within(services).getByRole('link', { name: policy }).closest('li')!

        expect(within(note).getByRole('link', { name })).toHaveAttribute(
            'href',
            prefix + privacyPath,
        )
    },
)

it.each(languages)(
    'links "$name" in the contact section once booking is public',
    async ({ prefix, name }) => {
        booking.isPublic = true
        vi.stubEnv('DEV', false)
        await renderAt(prefix || '/')
        const contact = document.getElementById('kontakt')!

        expect(within(contact).getByRole('link', { name })).toHaveAttribute(
            'href',
            prefix + privacyPath,
        )
    },
)

it.each([privacyPath, bookingPath])(
    'lets search engines index %s once booking is public',
    async (path) => {
        booking.isPublic = true
        await renderAt(path)
        expect(robots()).toBeUndefined()
    },
)
