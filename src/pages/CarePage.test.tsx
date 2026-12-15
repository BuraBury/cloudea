import { screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { carePath } from '../data/links.ts'
import { renderAt } from '../test/renderAt.tsx'

it('is linked from its own section of the home page', async () => {
  await renderAt('/')
  const section = screen.getByRole('region', { name: 'Nail care' })
  expect(
    within(section).getByRole('link', {
      name: 'Nail care',
    }),
  ).toHaveAttribute('href', carePath)
})

it('leads from a damaged styling to the contact section', async () => {
  await renderAt(carePath)
  const contact = screen.getByRole('region', { name: 'Do zobaczenia w studiu' })
  expect(screen.getByRole('link', { name: 'Kontakt' })).toHaveAttribute(
    'href',
    `#${contact.id}`,
  )
})

it('offers a way back to the top of the page', async () => {
  await renderAt(carePath)
  expect(screen.getByRole('link', { name: 'Wróć na górę' })).toHaveAttribute(
    'href',
    '#top',
  )
})
