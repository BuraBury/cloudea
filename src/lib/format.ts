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
