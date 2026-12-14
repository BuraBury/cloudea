import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import App from '../App.tsx'
import {
  booksyUrl,
  facebookUrl,
  instagramUrl,
  whatsappUrl,
} from '../data/links.ts'
import i18n from '../i18n'

const booking = { pl: 'Umów wizytę', de: 'Termin buchen' }
const booksy = { pl: 'Zarezerwuj na Booksy', de: 'Bei Booksy buchen' }
const whatsapp = {
  pl: {
    label: 'Napisz na WhatsApp',
    message: 'Dzień dobry, chcę umówić wizytę.',
  },
  de: {
    label: 'Per WhatsApp schreiben',
    message: 'Guten Tag, ich möchte einen Termin buchen.',
  },
}
const notice = {
  pl: '(otwiera się w nowej karcie)',
  de: '(öffnet in neuem Tab)',
}

afterEach(async () => {
  await i18n.changeLanguage('pl')
})

describe.each(['pl', 'de'] as const)('links leaving the site in %s', (lng) => {
  it.each([
    ['booking in the header', booking[lng], [booksyUrl]],
    ['booking in the contact section', booksy[lng], [booksyUrl]],
    ['Instagram', 'Instagram: cloudea_nails', [instagramUrl]],
    ['Facebook', 'Facebook: Cloudea nail studio', [facebookUrl]],
    [
      'WhatsApp',
      whatsapp[lng].label,
      [`${whatsappUrl}?text=${encodeURIComponent(whatsapp[lng].message)}`],
    ],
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
