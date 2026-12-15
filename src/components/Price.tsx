import { Fragment, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import type { LengthAmounts, ServicePrice } from '../data/services.ts'

function useCurrencyFormat() {
    const { i18n } = useTranslation()

    return new Intl.NumberFormat(i18n.language, {
        style: 'currency',
        currency: 'PLN',
        trailingZeroDisplay: 'stripIfInteger',
    })
}

const currencySign = (currency: Intl.NumberFormat) =>
    currency.formatToParts(0).find(({ type }) => type === 'currency')!.value

function LengthPrices({ amounts }: { amounts: LengthAmounts }) {
    const { t } = useTranslation()
    const currency = useCurrencyFormat()
    const prices = Object.entries(amounts)
    const label = 'text-label font-normal'
    const dot = 'px-[0.3em]'

    return (
        <>
            <span
                aria-hidden="true"
                className="inline-grid grid-flow-col grid-rows-[auto_auto] justify-items-center"
            >
                {prices.map(([size, amount], i) => (
                    <Fragment key={size}>
                        {i > 0 && (
                            <>
                                <span className={`${label} ${dot}`}>·</span>
                                <span className={dot}>·</span>
                            </>
                        )}
                        <span className={label}>{size}</span>
                        <span>{amount}</span>
                    </Fragment>
                ))}
                <span className="row-start-2 pl-[0.3em]">{currencySign(currency)}</span>
            </span>
            <span className="sr-only">
                {prices
                    .map(
                        ([size, amount]) =>
                            `${t('services.length', { size })}: ${currency.format(amount)}`,
                    )
                    .join(', ')}
            </span>
        </>
    )
}

export default function Price({ price }: { price: ServicePrice }): ReactElement | string {
    const { t } = useTranslation()
    const currency = useCurrencyFormat()

    switch (price.kind) {
        case 'single':
            return currency.format(price.amount)
        case 'perNail':
            return t('services.perNail', { price: currency.format(price.amount) })
        case 'perLength':
            return <LengthPrices amounts={price.amounts} />
        case 'included':
            return t('services.included')
    }
}
