import { motion, useReducedMotion, type MotionProps } from 'motion/react'
import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { serviceCategories } from '../data/services.ts'
import { languages, type Language } from '../i18n'
import { formatPrice, priceParts } from '../lib/format.ts'

type Category = (typeof serviceCategories)[number]
type Item = Category['items'][number]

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
    const { before, numbers, after } = priceParts(
      sizes.map(([, price]) => price),
      locale,
    )
    // Two rows on a grid, so each size sits right above its own price and
    // the dots between the sizes above the dots between the prices.
    const label = 'text-[0.5625rem] font-light text-ivory/85'
    const dot = 'px-[0.3em]'
    return (
      <>
        <span
          aria-hidden="true"
          className="inline-grid grid-flow-col grid-rows-[auto_auto] justify-items-center"
        >
          {before && (
            <>
              <span />
              <span>{before}</span>
            </>
          )}
          {sizes.map(([size], i) => (
            <Fragment key={size}>
              {i > 0 && (
                <>
                  <span className={`${label} ${dot}`}>·</span>
                  <span className={dot}>·</span>
                </>
              )}
              <span className={label}>{size}</span>
              <span>{numbers[i]}</span>
            </Fragment>
          ))}
          {after && (
            <>
              <span />
              <span>{after}</span>
            </>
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
            className="flex items-center justify-between gap-4 rounded-[26px] border border-ivory/70 bg-deep/70 px-5 py-3 text-[0.8125rem] leading-snug md:text-sm"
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
  const reduced = useReducedMotion()

  const notes = serviceCategories.flatMap((category) => category.notes)

  return (
    <section
      id="uslugi"
      aria-labelledby="uslugi-heading"
      // Deeper than the page, but blended into it at both ends so there is no
      // hard line. The bottom blend stays short, clear of the speech bubble,
      // whose tail is filled with the deep colour.
      //
      // Like the about section over the hero, it is a card that slides up
      // over the pinned reasons circle: on top of it, with rounded top corners
      // and a soft shadow cast upwards. The circle is behind its first screen
      // only, so that screen is frosted glass and the section's own background
      // starts just before it ends. It is pulled up by one screen to overlap
      // the last screen of the circle's track; for visitors who prefer reduced
      // motion nothing is pinned, so it simply follows.
      className={`relative z-10 rounded-t-[28px] border-t border-ivory/30 bg-[linear-gradient(to_bottom,transparent_98svh,var(--color-deep)_98svh,var(--color-deep)_calc(100%-5rem),var(--color-night))] px-5 pt-14 pb-24 shadow-[0_-40px_40px_rgb(0_0_0/0.5)] md:rounded-t-[48px] md:pt-20 md:pb-36 ${reduced ? '' : '-mt-[100svh]'}`}
    >
      <div
        aria-hidden="true"
        className="glass inset-x-0 top-0 h-svh [--glass:var(--color-deep)] [--tint:68%]"
      />
      <div className="mx-auto max-w-5xl">
        <h2
          id="uslugi-heading"
          className="text-center font-serif text-[2.75rem] leading-tight md:text-6xl"
        >
          {t('services.heading')}
        </h2>

        {/* Two columns of categories on wider screens. */}
        <div className="mt-14 gap-16 md:mt-24 md:columns-2">
          {serviceCategories.map((category) => (
            <CategoryPrices
              key={category.id}
              category={category}
              className="mb-14 break-inside-avoid last:mb-0 md:mb-20"
            />
          ))}
        </div>

        {notes.length > 0 && (
          <motion.div
            {...fadeIn()}
            className="mx-auto mt-20 max-w-xl pb-7 md:mt-28 md:max-w-2xl"
          >
            <h3 className="spaced pl-5">{t('services.notesHeading')}</h3>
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
