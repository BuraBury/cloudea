import { screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { policyPath } from '../data/links.ts'
import { renderAt } from '../test/renderAt.tsx'

it('is linked from the services section of the home page', async () => {
  await renderAt('/')
  expect(
    within(screen.getByRole('region', { name: 'Usługi' })).getByRole('link', {
      name: 'Regulamin',
    }),
  ).toHaveAttribute('href', policyPath)
})

it('links every entry in the contents to its section', async () => {
  await renderAt(policyPath)
  const contents = screen.getByRole('navigation', { name: 'Spis treści' })
  const links = [...contents.querySelectorAll('a')]

  expect(links).toHaveLength(8)
  for (const link of links) {
    const section = screen.getByRole('region', { name: link.textContent })
    expect(link).toHaveAttribute('href', `#${section.id}`)
  }
})

it('continues the numbering after an unnumbered paragraph', async () => {
  await renderAt(policyPath)
  const cancelling = screen.getByText(/^Klient może odwołać/)
  expect(cancelling.closest('ol')).toHaveAttribute('start', '5')
})

it('leaves the full stop after an address out of the link', async () => {
  await renderAt(policyPath)
  expect(screen.getByRole('link', { name: /uokik/ })).toHaveAttribute(
    'href',
    'https://uokik.gov.pl/pozasadowe_rozwiazywanie_sporow_konsumenckich.php',
  )
})
