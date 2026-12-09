import { describe, expect, it } from 'vitest'
import { formatDate, formatPrice, formatPrices, priceParts } from './format.ts'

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

describe('formatPrices', () => {
  it('lists several prices with one currency sign', () => {
    expect(plain(formatPrices([130, 140, 160]))).toBe('130 · 140 · 160 zł')
  })

  it('follows the locale, wherever it puts the sign', () => {
    expect(plain(formatPrices([1500, 12.5], 'de-DE'))).toBe('1.500 · 12,50 PLN')
    expect(plain(formatPrices([130, 140], 'en-US'))).toBe('PLN 130 · 140')
  })
})

describe('priceParts', () => {
  it('splits several prices into the numbers and what surrounds them', () => {
    const parts = priceParts([130, 140, 160])
    expect(parts.numbers).toEqual(['130', '140', '160'])
    expect(plain(parts.before)).toBe('')
    expect(plain(parts.after)).toBe(' zł')
  })

  it('puts the sign before the numbers where the locale does', () => {
    const parts = priceParts([130, 140], 'en-US')
    expect(plain(parts.before)).toBe('PLN ')
    expect(plain(parts.after)).toBe('')
  })
})

describe('formatDate', () => {
  it('writes the date in Polish, in studio time', () => {
    expect(formatDate(new Date('2026-11-27T23:30:00Z'))).toBe(
      'sobota, 28 listopada',
    )
  })
})
