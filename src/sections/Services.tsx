import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { serviceCategories } from '../data/services.ts'
import { currencySign, formatPrice } from '../lib/format.ts'

type Category = (typeof serviceCategories)[number]
type Item = Category['items'][number]
type Sizes = Extract<Item, { sizes: object }>['sizes']

const notes = serviceCategories.flatMap((category) => category.notes)

function SizePrices({ sizes }: { sizes: Sizes }) {
  const { t, i18n } = useTranslation()
  const prices = Object.entries(sizes)
  const label = 'text-[0.5625rem] font-normal'
  const dot = 'px-[0.3em]'

  return (
    <>
      <span
        aria-hidden="true"
        className="inline-grid grid-flow-col grid-rows-[auto_auto] justify-items-center"
      >
        {prices.map(([size, price], i) => (
          <Fragment key={size}>
            {i > 0 && (
              <>
                <span className={`${label} ${dot}`}>·</span>
                <span className={dot}>·</span>
              </>
            )}
            <span className={label}>{size}</span>
            <span>{price}</span>
          </Fragment>
        ))}
        <span className="row-start-2 pl-[0.3em]">
          {currencySign(i18n.language)}
        </span>
      </span>
      <span className="sr-only">
        {prices
          .map(
            ([size, price]) =>
              `${t('services.length', { size })}: ${formatPrice(price, i18n.language)}`,
          )
          .join(', ')}
      </span>
    </>
  )
}

function Price({ item }: { item: Item }) {
  const { t, i18n } = useTranslation()

  if ('sizes' in item) return <SizePrices sizes={item.sizes} />

  const amount: number = item.price
  if (amount === 0) return t('services.included')

  const price = formatPrice(amount, i18n.language)
  return 'perNailFrom' in item ? t('services.perNailFrom', { price }) : price
}

function CategoryPrices({ category }: { category: Category }) {
  const { t } = useTranslation()

  return (
    <div className="mb-14 break-inside-avoid last:mb-0 md:mb-20">
      <h3 className="spaced text-center">
        {t(`services.category.${category.id}`)}
      </h3>
      <ul className="mt-5 grid gap-2.5">
        {category.items.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-x-2 rounded-[26px] border border-grey px-4 py-3 leading-snug max-[22rem]:flex-wrap md:gap-x-4 md:px-5"
          >
            <span className="min-w-0 wrap-break-word">
              {t(`services.item.${item.id}`)}
            </span>
            <span className="ml-auto shrink-0 text-right font-semibold whitespace-nowrap">
              <Price item={item} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Notes() {
  const { t } = useTranslation()

  return (
    <ul className="mt-14 grid gap-6 pb-7 leading-relaxed text-brown/80 md:mt-20 md:grid-cols-2 md:gap-16">
      {notes.map((note) => (
        <li
          key={note}
          className="mx-5.25 border-l border-brown pl-5 md:max-w-88"
        >
          {t(`services.note.${note}`)}
        </li>
      ))}
    </ul>
  )
}

export default function Services() {
  const { t } = useTranslation()

  return (
    <section
      id="uslugi"
      aria-labelledby="uslugi-heading"
      className="bg-beige px-5 pt-14 pb-12 text-brown md:pt-20 md:pb-16"
    >
      <div className="mx-auto max-w-5xl">
        <h2 id="uslugi-heading" className="section-heading text-center">
          {t('services.heading')}
        </h2>
        <div className="mt-14 gap-16 md:mt-24 md:columns-2">
          {serviceCategories.map((category) => (
            <CategoryPrices key={category.id} category={category} />
          ))}
        </div>
        <Notes />
      </div>
    </section>
  )
}
