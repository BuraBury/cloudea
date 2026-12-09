// Prices are in PLN in every language; only the formatting follows the locale.
function priceFormat(amount: number, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'PLN',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  })
}

export function formatPrice(amount: number, locale = 'pl-PL'): string {
  return priceFormat(amount, locale).format(amount)
}

const numberParts = new Set(['integer', 'group', 'decimal', 'fraction'])

/**
 * Several prices sharing one currency sign, like "130 · 140 · 160 zł". The
 * sign stays wherever the locale puts it.
 */
export function formatPrices(amounts: number[], locale = 'pl-PL'): string {
  const numbers = amounts
    .map((amount) => {
      const parts = priceFormat(amount, locale).formatToParts(amount)
      return parts
        .filter((part) => numberParts.has(part.type))
        .map((part) => part.value)
        .join('')
    })
    .join(' · ')

  const last = amounts[amounts.length - 1]
  let placed = false
  return priceFormat(last, locale)
    .formatToParts(last)
    .map((part) => {
      if (!numberParts.has(part.type)) return part.value
      if (placed) return ''
      placed = true
      return numbers
    })
    .join('')
}

export function formatDate(date: Date, locale = 'pl-PL'): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Europe/Warsaw',
  }).format(date)
}
