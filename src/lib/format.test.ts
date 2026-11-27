import { describe, expect, it } from 'vitest'
import { formatDate, formatPrice } from './format.ts'

// Intl separates the amount and currency with a non-breaking space.
const plain = (text: string) => text.replace(/\s/g, ' ')

describe('formatPrice', () => {
  it('shows whole złoty without decimals', () => {
    expect(plain(formatPrice(130))).toBe('130 zł')
  })

  it('shows grosze when there are any', () => {
    expect(plain(formatPrice(12.5))).toBe('12,50 zł')
  })
})

describe('formatDate', () => {
  it('writes the date in Polish, in studio time', () => {
    expect(formatDate(new Date('2026-11-27T23:30:00Z'))).toBe(
      'sobota, 28 listopada',
    )
  })
})
