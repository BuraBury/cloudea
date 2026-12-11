import { describe, expect, it } from 'vitest'
import { formatPrice, priceParts } from './format.ts'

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
