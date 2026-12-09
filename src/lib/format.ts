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
 * Several prices sharing one currency sign, in pieces: the numbers alone, and
 * what goes before and after them, so the sign stays wherever the locale puts
 * it. For 130, 140 and 160 in Polish: "", ["130", "140", "160"] and " zł".
 */
export function priceParts(amounts: number[], locale = 'pl-PL') {
  const numbers = amounts.map((amount) =>
    priceFormat(amount, locale)
      .formatToParts(amount)
      .filter((part) => numberParts.has(part.type))
      .map((part) => part.value)
      .join(''),
  )

  const last = amounts[amounts.length - 1]
  const parts = priceFormat(last, locale).formatToParts(last)
  const first = parts.findIndex((part) => numberParts.has(part.type))
  const end = parts.findLastIndex((part) => numberParts.has(part.type))
  const join = (from: typeof parts) => from.map((part) => part.value).join('')

  return {
    before: join(parts.slice(0, first)),
    numbers,
    after: join(parts.slice(end + 1)),
  }
}

/** Several prices sharing one currency sign, like "130 · 140 · 160 zł". */
export function formatPrices(amounts: number[], locale = 'pl-PL'): string {
  const { before, numbers, after } = priceParts(amounts, locale)
  return before + numbers.join(' · ') + after
}

export function formatDate(date: Date, locale = 'pl-PL'): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Europe/Warsaw',
  }).format(date)
}
