import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react'
import { useTranslation } from 'react-i18next'
import leopard from '../assets/gallery/leopard.webp'

// Slow and calm: a long ease-out, no spring, each line a little after the last.
const fadeIn = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.3, delay, ease: 'easeOut' as const },
})

export default function Hero() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()

  // The hero stays pinned while the about section slides up over it, like the
  // next page laid on top. Over that first screen of scrolling it only fades:
  // it darkens and its text fades out, without moving or changing size. For
  // visitors who prefer reduced motion it simply scrolls away.
  const { scrollY } = useScroll()
  const away = useTransform(scrollY, (y) =>
    reduced ? 0 : Math.min(1, Math.max(0, y / window.innerHeight)),
  )
  const dim = useTransform(away, [0, 1], [0, 0.3])
  const textFade = useTransform(away, [0, 0.55], [1, 0])

  return (
    <motion.section
      id="start"
      // Phone browsers show the page through their see-through bottom toolbar,
      // so a hero that ends above the toolbar lets the about section peek out
      // beneath it. --under carries the photo on below the toolbar: by the
      // toolbar's own height (at least 4rem on phones, as not every browser
      // reports it), plus 3rem for the strip by the home indicator, which no
      // viewport unit includes. The bottom padding grows by the same amount,
      // so the text stays above the toolbar.
      className={`photo-veil flex h-[calc(100svh+var(--under))] min-h-[calc(36rem+var(--under))] flex-col overflow-hidden px-6 pt-16 pb-[calc(6.5rem+env(safe-area-inset-bottom)+var(--under))] [--under:calc(max(100lvh-100svh,4rem)+3rem)] md:px-12 md:pb-[calc(3.5rem+var(--under))] md:[--under:calc(100lvh-100svh)] lg:px-20 ${reduced ? '' : 'sticky top-0'}`}
    >
      <img
        src={leopard}
        alt={t('gallery.photo.leopard')}
        width={1179}
        height={1161}
        fetchPriority="high"
        className="absolute inset-0 size-full object-cover"
      />
      {/* Darkens the whole hero as it recedes. */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: dim }}
        className="pointer-events-none absolute inset-0 z-10 bg-shade"
      />
      <motion.div
        style={{ opacity: textFade }}
        className="flex flex-1 flex-col"
      >
        {/* "user": for visitors who prefer reduced motion the text only
            fades, without rising. */}
        <MotionConfig reducedMotion="user">
          {/* The studio name comes first for screen readers, but is shown
              last, as a small label at the foot of the photo. */}
          <motion.h1
            {...fadeIn(1)}
            className="spaced order-last mt-14 text-muted md:mt-20"
          >
            {t('brand.name')} {t('brand.tagline')}
          </motion.h1>
          <div className="mt-auto max-w-xl">
            <motion.p
              {...fadeIn(0.2)}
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
