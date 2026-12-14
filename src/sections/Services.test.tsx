import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, it } from 'vitest'
import Services from './Services.tsx'

it.each([
  ['a single price', 'Princess nails', /\d+ zł$/],
  ['a price per nail', 'Proste', /\d+,\d{2} zł \/ paznokieć$/],
  [
    'a price for every length',
    'Przedłużenie żelowe, odnowa',
    /Długość S: \d+ zł, Długość M: \d+ zł, Długość L: \d+ zł$/,
  ],
  ['a service without a charge', 'French / Baby Boomer / Pyłek', /w cenie$/],
])('shows %s', (_, service, price) => {
  render(<Services />, { wrapper: MemoryRouter })
  expect(screen.getByText(service).closest('li')).toHaveTextContent(price)
})

it('explains the lengths in a dialog', async () => {
  render(<Services />, { wrapper: MemoryRouter })
  const openGuide = () =>
    userEvent.click(
      screen.getByRole('button', { name: 'Co oznaczają S, M i L?' }),
    )
  expect(screen.queryByRole('dialog')).toBeNull()

  await openGuide()
  const guide = screen.getByRole('dialog', { name: 'Długości S, M i L' })
  expect(guide).toHaveTextContent(/S1M1–3L3\+$/)

  await userEvent.click(within(guide).getByRole('heading'))
  expect(guide).toBeVisible()

  await userEvent.click(within(guide).getByRole('button', { name: 'Zamknij' }))
  expect(guide).not.toBeVisible()

  await openGuide()
  await userEvent.click(guide)
  expect(guide).not.toBeVisible()
})
