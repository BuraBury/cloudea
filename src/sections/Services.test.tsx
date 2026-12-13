import { render, screen } from '@testing-library/react'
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
  render(<Services />)
  expect(screen.getByText(service).closest('li')).toHaveTextContent(price)
})
