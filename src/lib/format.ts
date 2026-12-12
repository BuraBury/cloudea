const priceFormat = (locale: string) =>
  new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'PLN',
    trailingZeroDisplay: 'stripIfInteger',
  })

export const formatPrice = (amount: number, locale: string) =>
  priceFormat(locale).format(amount)

export const currencySign = (locale: string) =>
  priceFormat(locale)
    .formatToParts(0)
    .find(({ type }) => type === 'currency')!.value
