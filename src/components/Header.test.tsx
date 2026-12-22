import { act, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { bookingPath, carePath, policyPath } from '../data/links.ts'
import Contact from '../sections/Contact.tsx'
import Hero from '../sections/Hero.tsx'
import Services from '../sections/Services.tsx'
import { renderAt, renderPart } from '../test/renderAt.tsx'
import Header from './Header.tsx'
import HeaderLookArea from './HeaderLookArea.tsx'

let reports: (() => void)[]
let sectionUnderHeader: Element | null

beforeEach(() => {
    reports = []
    sectionUnderHeader = null
    vi.stubGlobal(
        'IntersectionObserver',
        class {
            report: (entries: { isIntersecting: boolean }[]) => void
            constructor(report: typeof this.report) {
                this.report = report
            }
            observe(target: Element) {
                reports.push(() =>
                    this.report([{ isIntersecting: !!sectionUnderHeader?.contains(target) }]),
                )
            }
            disconnect() {}
        },
    )
})

const scrollTo = (section: Element | null) => {
    sectionUnderHeader = section
    act(() => reports.forEach((report) => report()))
}

const header = () => {
    const logo = screen.getByRole('link', { name: 'Cloudea studio' })
    const actions = screen.getByRole('group', { name: 'Język' }).parentElement!
    return {
        glass: !logo.previousElementSibling!.classList.contains('opacity-0'),
        logo: !logo.classList.contains('invisible'),
        lightLogo: logo.classList.contains('text-beige'),
        lightActions: actions.classList.contains('text-beige'),
    }
}

const clear = {
    glass: false,
    logo: false,
    lightLogo: false,
    lightActions: false,
}
const plainGlass = {
    glass: true,
    logo: true,
    lightLogo: false,
    lightActions: false,
}

it('follows the section under it', () => {
    renderPart(
        <>
            <Header initialLook="clear-over-hero" />
            <Hero />
            <Services />
            <Contact />
        </>,
    )
    const hero = screen.getByRole('heading', { level: 1 }).closest('section')
    const services = screen.getByRole('region', { name: 'Usługi' })
    const contact = screen.getByRole('region', { name: 'Do zobaczenia w studiu' })

    expect(header()).toEqual(clear)

    scrollTo(services)
    expect(header()).toEqual(plainGlass)

    scrollTo(contact)
    expect(header()).toMatchObject({ glass: true, lightLogo: true })

    scrollTo(hero)
    expect(header()).toEqual(clear)
})

it.each([
    ['dark', { glass: true, logo: true, lightLogo: true, lightActions: true }],
    ['half-dark', { glass: true, logo: true, lightLogo: true, lightActions: false }],
] as const)('suits a %s section', (look, expected) => {
    renderPart(
        <>
            <Header />
            <section data-testid="section">
                <HeaderLookArea look={look} />
            </section>
        </>,
    )

    scrollTo(screen.getByTestId('section'))
    expect(header()).toEqual(expected)
})

it.each([
    ['/', clear],
    [carePath, plainGlass],
    [policyPath, plainGlass],
])('starts on %s in the look of its first section', async (path, expected) => {
    await renderAt(path)
    expect(header()).toEqual(expected)
})

it('is plain glass on a page where no section declares a look', () => {
    renderPart(
        <>
            <Header initialLook="clear-over-hero" />
            <Services />
        </>,
    )
    expect(header()).toEqual(plainGlass)
})

it.each([
    ['/', 'Umów wizytę', bookingPath],
    ['/de', 'Termin buchen', `/de${bookingPath}`],
])('leads from %s to the booking page', (path, name, href) => {
    renderPart(<Header />, path)
    expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
})
