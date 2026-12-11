import { MotionConfig, motion, useScroll, useTransform } from 'motion/react'
import { useTranslation } from 'react-i18next'
import leopard from '../assets/gallery/leopard.webp'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'

const rise = (delay: number) => ({
  initial: { y: 12 },
  animate: { y: 0 },
  transition: { duration: 1.3, delay, ease: 'easeOut' as const },
})

const fadeIn = (delay: number) => ({
  ...rise(delay),
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
})

export default function Hero() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()

  const { scrollY } = useScroll()
  const away = useTransform(scrollY, (y) =>
    reduced || y <= 0 ? 0 : Math.min(1, y / window.innerHeight),
  )
  const dim = useTransform(away, [0, 1], [0, 0.3])
  const textFade = useTransform(away, [0, 0.55], [1, 0])

  return (
    <motion.section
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
      <motion.div
        aria-hidden="true"
        style={{ opacity: dim }}
        className="pointer-events-none absolute inset-0 z-10 bg-shade"
      />
      <motion.div
        style={{ opacity: textFade }}
        className="flex flex-1 flex-col"
      >
        <MotionConfig reducedMotion="user">
          {/* First for screen readers, shown last. */}
          <motion.h1
            {...fadeIn(1)}
            className="spaced order-last mt-14 text-white md:mt-20"
          >
            {t('brand.name')} {t('brand.tagline')}
          </motion.h1>
          <div className="mt-auto max-w-xl">
            {/* Visible from the first paint: it is the page's largest content. */}
            <motion.p
              {...rise(0.2)}
              className="font-serif text-[2.625rem] leading-[1.08] md:text-6xl lg:text-7xl"
            >
              {t('hero.heading')}
              <span className="mt-2 block font-script text-[1.5em] leading-none">
                {t('hero.headingScript')}
              </span>
            </motion.p>
            <motion.div
              {...fadeIn(0.5)}
              aria-hidden="true"
              className="mt-6 mb-4 h-px w-12 bg-gold md:mt-8 md:mb-5"
            />
            <motion.p
              {...fadeIn(0.6)}
              className="max-w-68 text-[0.8125rem] leading-[1.7] font-light md:max-w-sm md:text-base"
            >
              {t('hero.lead')}
            </motion.p>
          </div>
        </MotionConfig>
      </motion.div>
    </motion.section>
  )
}
