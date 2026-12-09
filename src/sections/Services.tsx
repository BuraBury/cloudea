import { motion, useReducedMotion, type MotionProps } from 'motion/react'
import { useTranslation } from 'react-i18next'
import LengthChart from '../components/LengthChart.tsx'
import { serviceCategories } from '../data/services.ts'
import { languages, type Language } from '../i18n'
import { formatPrice, formatPrices } from '../lib/format.ts'

type Category = (typeof serviceCategories)[number]
type Item = Category['items'][number]

const pricedByLength = (category: Category) =>
  category.items.some((item) => 'sizes' in item)

/** A slow fade from just below, once, as the element scrolls into view. */
function useFadeIn() {
  const reduced = useReducedMotion()

  return (order = 0): MotionProps =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: '0px 0px -8% 0px' },
          transition: { duration: 1.2, ease: 'easeOut', delay: order * 0.08 },
        }
}

function Price({ item }: { item: Item }) {
  const { t, i18n } = useTranslation()
  const { locale } = languages[i18n.language as Language]

  if ('sizes' in item) {
    const sizes = Object.entries(item.sizes)
    return (
      <>
        <span aria-hidden="true">
          <span className="block -mr-[0.25em] text-[0.5625rem] font-light tracking-[0.25em] text-ivory/70">
            {sizes.map(([size]) => size).join(' · ')}
          </span>
          {formatPrices(
            sizes.map(([, price]) => price),
            locale,
          )}
        </span>
        <span className="sr-only">
          {sizes
            .map(
              ([size, price]) =>
                `${t('services.length', { size })}: ${formatPrice(price, locale)}`,
            )
            .join(', ')}
        </span>
      </>
    )
  }

  if ('perNailFrom' in item) {
    const price = formatPrice(item.price, locale)
    return t('services.perNailFrom', { price })
  }

  return item.price === 0
    ? t('services.included')
    : formatPrice(item.price, locale)
}

function CategoryPrices({
  category,
  className = '',
}: {
  category: Category
  className?: string
}) {
  const { t } = useTranslation()
  const fadeIn = useFadeIn()

  return (
    <div className={className}>
      <h3 className="spaced text-center">
        {t(`services.category.${category.id}`)}
      </h3>
      <ul className="mt-5 grid gap-2.5">
        {category.items.map((item, index) => (
          <motion.li
            key={item.id}
            {...fadeIn(index)}
            className="flex items-center justify-between gap-4 rounded-[26px] border border-ivory/70 px-5 py-3 text-[0.8125rem] leading-snug md:text-sm"
          >
            {/* A long German word breaks rather than overflows on narrow phones. */}
            <span className="min-w-0 wrap-break-word">
              {t(`services.item.${item.id}`)}
            </span>
            <span className="shrink-0 text-right font-semibold whitespace-nowrap">
              <Price item={item} />
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

export default function Services() {
  const { t } = useTranslation()
  const fadeIn = useFadeIn()

  // Categories priced by length sit beside the S/M/L chart; the rest share
  // two columns on wider screens.
  const charted = serviceCategories.filter(pricedByLength)
  const others = serviceCategories.filter((c) => !pricedByLength(c))
  const notes = serviceCategories.flatMap((category) => category.notes)

  return (
    <section
      id="uslugi"
      aria-labelledby="uslugi-heading"
      className="bg-deep px-5 py-24 md:py-36"
    >
      <div className="mx-auto max-w-5xl">
        <h2
          id="uslugi-heading"
          className="text-center font-serif text-[2.75rem] leading-tight md:text-6xl"
        >
          {t('services.heading')}
        </h2>

        <div className="mt-14 grid gap-14 md:mt-24 md:gap-20">
          {charted.map((category) => (
            <div
              key={category.id}
              className="grid items-center gap-12 md:grid-cols-2 md:gap-16"
            >
              <CategoryPrices category={category} />
              <LengthChart />
            </div>
          ))}

          <div className="gap-16 md:columns-2">
            {others.map((category) => (
              <CategoryPrices
                key={category.id}
                category={category}
                className="mb-14 break-inside-avoid last:mb-0 md:mb-20"
              />
            ))}
          </div>
        </div>

        {notes.length > 0 && (
          <motion.div
            {...fadeIn()}
            className="mx-auto mt-20 max-w-xl pb-7 md:mt-28 md:max-w-2xl"
          >
            <h3 className="pl-5 font-script text-[1.875rem] md:text-4xl">
              {t('services.notesHeading')}
            </h3>
            <div className="relative mt-4 rounded-[40px] border border-ivory/70 px-7 py-5 text-center text-[0.6875rem] leading-[1.7] tracking-[0.06em] uppercase md:px-10 md:py-6 md:text-xs">
              {notes.map((note) => (
                <p key={note} className="text-balance">
                  {t(`services.note.${note}`)}
                </p>
              ))}
              {/* The bubble's tail: it covers a piece of the outline and
                  draws two sides of a triangle below it. */}
              <svg
                aria-hidden="true"
                width="32"
                height="28"
                viewBox="0 0 32 28"
                className="absolute top-full left-10 overflow-visible"
              >
                <path
                  d="M0.5 -0.5 V27 L30 -0.5"
                  className="fill-deep stroke-ivory/70"
                />
                <path
                  d="M1.5 0 H28.5"
                  className="stroke-deep"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  )
}
