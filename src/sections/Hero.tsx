import { m, useScroll, useTransform } from 'motion/react'
import { useTranslation } from 'react-i18next'
import leopard from '../assets/gallery/leopard.webp'
import emblem from '../assets/emblem.webp'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'

export default function Hero() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()

  const { scrollY } = useScroll()
  const away = useTransform(scrollY, (y) =>
    reduced || y <= 0 ? 0 : Math.min(1, y / window.innerHeight),
  )
  const dim = useTransform(away, [0, 1], [0, 0.3])
  const logoFade = useTransform(away, [0, 0.55], [1, 0])

  return (
    <m.section
      id="start"
      // --under extends the photo beneath see-through phone toolbars (min 4rem,
      // as not every browser reports them) and the home-indicator strip (3rem).
      className={`photo-veil flex h-[calc(100svh+var(--under))] min-h-[calc(36rem+var(--under))] flex-col overflow-hidden px-6 pt-16 pb-[calc(6.5rem+env(safe-area-inset-bottom)+var(--under))] [--under:calc(max(100lvh-100svh,4rem)+3rem)] md:px-12 md:pb-[calc(3.5rem+var(--under))] md:[--under:calc(100lvh-100svh)] lg:px-20 ${reduced ? '' : 'sticky top-0'}`}
    >
      <img
        src={leopard}
        alt={t('gallery.photo.leopard')}
        width={1179}
        height={1161}
        fetchPriority="high"
        className="absolute inset-0 size-full object-cover object-[50%_15%]"
      />
      <m.div
        aria-hidden="true"
        style={{ opacity: dim }}
        className="pointer-events-none absolute inset-0 z-10 bg-shade"
      />
      <m.div
        style={{ opacity: logoFade }}
        className="flex flex-1 items-center justify-center"
      >
        <h1>
          <img
            src={emblem}
            alt={`${t('brand.name')} ${t('brand.tagline')}`}
            width={366}
            height={720}
            className="h-48 w-auto md:h-64 lg:h-72"
          />
        </h1>
      </m.div>
    </m.section>
  )
}
