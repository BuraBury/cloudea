import { screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { carePath } from '../data/links.ts'
import { renderAt } from '../test/renderAt.tsx'

it('leads from a damaged styling to the contact section', async () => {
  await renderAt(carePath)
  const contact = screen.getByRole('region', { name: 'Do zobaczenia w studiu' })
  expect(screen.getByRole('link', { name: 'Kontakt' })).toHaveAttribute(
    'href',
    `#${contact.id}`,
  )
})
