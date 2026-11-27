import { motion } from 'motion/react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import LengthChart from '../components/LengthChart.tsx'
import { serviceCategories } from '../data/services.ts'
import { languages, type Language } from '../i18n'
import { useSectionProgress, useShift } from '../hooks/useScrollMotion.ts'
import { formatPrice } from '../lib/format.ts'

type Item = (typeof serviceCategories)[number]['items'][number]

function Price({ item }: { item: Item }) {
  const { t, i18n } = useTranslation()
  const { locale } = languages[i18n.language as Language]

  if ('sizes' in item) {
    return (
      <dl className="mt-2 flex gap-8">
        {Object.entries(item.sizes).map(([size, price]) => (
          <div key={size}>
            <dt className="text-xs text-taupe-dark">
              {t('services.length', { size })}
            </dt>
            <dd>{formatPrice(price, locale)}</dd>
          </div>
        ))}
      </dl>
    )
  }

  if ('perNailFrom' in item) {
    const price = formatPrice(item.price, locale)
    return <p className="mt-1">{t('services.perNailFrom', { price })}</p>
  }

  return (
    <p className="mt-1">
      {item.price === 0
        ? t('services.included')
        : formatPrice(item.price, locale)}
    </p>
  )
}

export default function Services() {
  const { t } = useTranslation()
  const [openId, setOpenId] = useState<string | null>(serviceCategories[0].id)

  // The giant heading slides across while the section comes into view.
  const bannerRef = useRef<HTMLDivElement>(null)
  const progress = useSectionProgress(bannerRef)
  const slide = useShift(progress, 60, -30, { unit: 'vw' })

  return (
    <section id="uslugi" className="pb-6">
      <div ref={bannerRef} className="pt-4 pb-10">
        <motion.h2
          style={{ x: slide }}
          className="font-display text-brown text-[24vw] leading-none whitespace-nowrap uppercase"
        >
          {t('services.heading')}
        </motion.h2>
      </div>

      <ol className="mx-auto max-w-5xl px-5 lg:pr-24">
        {serviceCategories.map((category, index) => {
          const open = openId === category.id
          return (
            <li key={category.id} className="relative">
              <div className="h-px bg-ink/25" />
              <h3>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`services-${category.id}`}
                  onClick={() => setOpenId(open ? null : category.id)}
                  className="flex w-full cursor-pointer items-center gap-5 py-5 text-left text-3xl uppercase max-[24rem]:gap-3 max-[24rem]:text-2xl md:gap-16 md:text-5xl"
                >
                  <span aria-hidden="true" className="text-taupe">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {/* Long German words may break on narrow phones. */}
                  <span className="min-w-0 grow wrap-break-word hyphens-auto">
                    {t(`services.category.${category.id}`)}
                  </span>
                  <span aria-hidden="true">{open ? '−' : '+'}</span>
                </button>
              </h3>
              <div id={`services-${category.id}`} hidden={!open}>
                {/* Categories priced by length show what S, M and L mean. */}
                <div
                  className={
                    category.items.some((item) => 'sizes' in item)
                      ? 'grid items-start gap-8 pb-8 md:grid-cols-[1fr_13rem] md:pr-20 lg:grid-cols-[1fr_16rem] lg:pr-0'
                      : undefined
                  }
                >
                  <div>
                    <ul className="divide-y divide-ink/10 md:pl-28">
                      {category.items.map((item) => (
                        <li key={item.id} className="py-4">
                          <h4 className="text-xl">
                            {t(`services.item.${item.id}`)}
                          </h4>
                          <Price item={item} />
                        </li>
                      ))}
                    </ul>
                    {category.notes.map((note) => (
                      <p
                        key={note}
                        className="pb-3 text-sm text-taupe-dark md:pl-28"
                      >
                        {t(`services.note.${note}`)}
                      </p>
                    ))}
                  </div>
                  {category.items.some((item) => 'sizes' in item) && (
                    <LengthChart />
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
