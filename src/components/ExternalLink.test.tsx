import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import App from '../App.tsx'
import { booksyUrl, facebookUrl, instagramUrl } from '../data/links.ts'
import i18n from '../i18n'

const booking = { pl: 'Umów wizytę', de: 'Termin buchen' }
const notice = {
  pl: '(otwiera się w nowej karcie)',
  de: '(öffnet in neuem Tab)',
}

afterEach(async () => {
  await i18n.changeLanguage('pl')
})

describe.each(['pl', 'de'] as const)('links leaving the site in %s', (lng) => {
  it.each([
    ['booking', booking[lng], [booksyUrl, booksyUrl]],
    ['Instagram', 'Instagram: cloudea_nails', [instagramUrl]],
    ['Facebook', 'Facebook: Cloudea nail studio', [facebookUrl]],
  ])('announces the new tab for %s', async (_, label, destinations) => {
    await i18n.changeLanguage(lng)
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    )

    const links = screen.getAllByRole('link', {
      name: `${label} ${notice[lng]}`,
    })

    expect(links.map((link) => link.getAttribute('href'))).toEqual(destinations)
    links.forEach((link) => expect(link).toHaveAttribute('target', '_blank'))
  })
})
