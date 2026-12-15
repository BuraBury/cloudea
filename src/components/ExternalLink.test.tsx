import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  booksyUrl,
  facebookUrl,
  instagramUrl,
  whatsappUrl,
} from '../data/links.ts'
import { renderAt } from '../test/renderAt.tsx'
import { setBrowserLanguages } from '../test/setBrowserLanguages.ts'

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

afterEach(() => {
  vi.restoreAllMocks()
})

describe.each(['pl', 'de'] as const)('links leaving the site in %s', (lng) => {
  it.each([
    ['booking in the contact section', booksy[lng], [booksyUrl]],
    ['Instagram', 'Instagram: cloudea_nails', [instagramUrl]],
    ['Facebook', 'Facebook: Cloudea nail studio', [facebookUrl]],
    [
      'WhatsApp',
      whatsapp[lng].label,
      [`${whatsappUrl}?text=${encodeURIComponent(whatsapp[lng].message)}`],
    ],
  ])('announces the new tab for %s', async (_, label, destinations) => {
    setBrowserLanguages(lng)
    await renderAt('/')

    const links = await screen.findAllByRole('link', {
      name: `${label} ${notice[lng]}`,
    })

    expect(links.map((link) => link.getAttribute('href'))).toEqual(destinations)
    links.forEach((link) => expect(link).toHaveAttribute('target', '_blank'))
  })
})
