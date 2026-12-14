import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, it } from 'vitest'
import App from '../App.tsx'
import { carePath } from '../data/links.ts'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

it('is linked from the gallery section of the home page', () => {
  renderAt('/')
  const gallery = screen.getByRole('region', { name: 'Wybrane stylizacje' })
  expect(
    within(gallery).getByRole('link', {
      name: 'Nail care',
    }),
  ).toHaveAttribute('href', carePath)
})

it('leads from a damaged styling to the contact section', () => {
  renderAt(carePath)
  const contact = screen.getByRole('region', { name: 'Do zobaczenia w studiu' })
  expect(
    screen.getByRole('link', { name: 'Skontaktuj się ze mną' }),
  ).toHaveAttribute('href', `#${contact.id}`)
})

it('offers a way back to the top of the page', () => {
  renderAt(carePath)
  expect(screen.getByRole('link', { name: 'Wróć na górę' })).toHaveAttribute(
    'href',
    '#top',
  )
})
