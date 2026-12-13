import { act, render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import Contact from '../sections/Contact.tsx'
import Hero from '../sections/Hero.tsx'
import Services from '../sections/Services.tsx'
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
          this.report([
            { isIntersecting: !!sectionUnderHeader?.contains(target) },
          ]),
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
  const name = screen.getByRole('link', { name: 'Cloudea nail studio' })
  const actions = screen.getByRole('group', { name: 'Język' }).parentElement!
  return {
    glass: !name.previousElementSibling!.classList.contains('opacity-0'),
    lightName: name.classList.contains('text-beige'),
    lightActions: actions.classList.contains('text-beige'),
  }
}

const clear = { glass: false, lightName: false, lightActions: false }
const plainGlass = { glass: true, lightName: false, lightActions: false }

it('follows the section under it', () => {
  render(
    <>
      <Header />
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
  expect(header()).toMatchObject({ glass: true, lightName: true })

  scrollTo(hero)
  expect(header()).toEqual(clear)
})

it.each([
  ['dark', { glass: true, lightName: true, lightActions: true }],
  ['half-dark', { glass: true, lightName: true, lightActions: false }],
] as const)('suits a %s section', (look, expected) => {
  render(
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

it('is plain glass on a page where no section declares a look', () => {
  render(
    <>
      <Header />
      <Services />
    </>,
  )
  expect(header()).toEqual(plainGlass)
})
