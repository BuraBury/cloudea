import { motion, useReducedMotion, type Variants } from 'motion/react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import nude from '../assets/gallery/nude.webp'
import portrait from '../assets/portrait.webp'
import { useSectionProgress, useShift } from '../hooks/useScrollMotion.ts'

/**
 * The reasons from the top of the circle, clockwise, one every 60 degrees,
 * and where each label sits relative to its dot. Labels on the sides sit a
 * little above or below their dot and start just inside it, clear of the
 * line, which leaves room for the longest German word on a 360px phone.
 */
const reasons = [
  ['easyCare', 'bottom-(--gap) left-0 w-(--wide) -translate-x-1/2'],
  ['confidence', '-top-(--lift) -left-(--in) w-(--label) -translate-y-1/2'],
  ['time', 'top-(--lift) -left-(--in) w-(--label) -translate-y-1/2'],
  ['safe', 'top-(--gap) left-0 w-(--wide) -translate-x-1/2'],
  ['personal', 'top-(--lift) -right-(--in) w-(--label) -translate-y-1/2'],
  ['lasting', '-top-(--lift) -right-(--in) w-(--label) -translate-y-1/2'],
] as const

// The CSS keyword `ease`, for slow fades without any bounce.
const ease = [0.25, 0.1, 0.25, 1] as const

function Reasons() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()

  // With reduced motion the hidden state is the same as the shown one, so
  // everything is there at once.
  const heading: Variants = {
    hidden: reduced ? { opacity: 1 } : { opacity: 0, y: 10 },
    shown: { opacity: 1, y: 0, transition: { duration: 1.4, ease } },
  }
  const item: Variants = {
    hidden: { opacity: reduced ? 1 : 0 },
    shown: (i: number) => ({
      opacity: 1,
      transition: { duration: 1.3, ease, delay: 0.6 + 0.35 * i },
    }),
  }

  return (
    <div className="photo-veil flex min-h-[36rem] items-center justify-center overflow-hidden px-2 py-36 md:min-h-[48rem]">
      <img
        src={nude}
        alt=""
        width={1179}
        height={1164}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {/* Sizes for a 360px phone, scaled up from tablets on. Placement uses
          left/top only, so the fades are free to use opacity and transform. */}
      <motion.div
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.4 }}
        className="relative size-[calc(var(--r)*2)] shrink-0 [--dot:15px] [--gap:14px] [--in:6px] [--label:104px] [--lift:24px] [--r:88px] [--wide:116px] md:[--dot:18px] md:[--gap:22px] md:[--in:8px] md:[--label:170px] md:[--lift:34px] md:[--r:160px] md:[--wide:220px]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-ivory"
        />
        <div className="absolute inset-0 grid place-items-center text-center">
          <motion.h3
            variants={heading}
            className="w-[128px] font-serif text-[19px] leading-[1.15] italic md:w-[240px] md:text-[34px]"
          >
            {t('about.reasons.heading')}
          </motion.h3>
        </div>
        <ul>
          {reasons.map(([key, place], i) => {
            const angle = (i * Math.PI) / 3
            const x = Math.sin(angle).toFixed(4)
            const y = (-Math.cos(angle)).toFixed(4)
            return (
              <motion.li
                key={key}
                variants={item}
                custom={i}
                className="absolute size-0"
                style={{
                  left: `calc(50% + var(--r) * ${x})`,
                  top: `calc(50% + var(--r) * ${y})`,
                }}
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-[calc(var(--dot)/2)] -left-[calc(var(--dot)/2)] size-(--dot) rounded-full bg-wine shadow-[0_0_0_3px_var(--color-night)]"
                />
                <span
                  className={`absolute text-center text-[8px] leading-[1.5] tracking-[0.14em] uppercase md:text-[11px] md:tracking-[0.24em] ${place}`}
                >
                  {t(`about.reasons.item.${key}`)}
                </span>
              </motion.li>
            )
          })}
        </ul>
      </motion.div>
    </div>
  )
}

export default function About() {
  const { t } = useTranslation()
  const ref = useRef<HTMLElement>(null)
  const progress = useSectionProgress(ref)
  const photo = useShift(progress, 60, -60)

  return (
    <section ref={ref} id="o-mnie">
      <div className="mx-auto grid w-full max-w-5xl items-center gap-14 px-5 pt-28 pb-24 md:grid-cols-2 md:gap-16 md:pb-32">
        <div>
          <h2 className="font-serif text-4xl leading-tight text-ivory md:text-6xl">
            {t('about.heading')}
          </h2>
          <div aria-hidden="true" className="mt-5 h-px w-16 bg-wine" />
          <p className="mt-6 font-serif text-xl text-ivory/90 italic md:text-2xl">
            {t('about.greeting')}
          </p>
          <p className="mt-6 max-w-md leading-relaxed font-light text-muted md:text-lg">
            {t('about.body')}
          </p>
        </div>
        {/* Its own layer, so moving it leaves no trails on the background. */}
        <motion.div
          style={{ y: photo }}
          className="relative isolate mx-auto w-full max-w-sm will-change-transform md:max-w-none"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 translate-2 md:translate-3 rounded-[2px] border border-ivory/40"
          />
          <img
            src={portrait}
            alt={t('hero.photoAlt')}
            width={1122}
            height={1402}
            loading="lazy"
            className="h-auto w-full rounded-[2px]"
          />
        </motion.div>
      </div>
      <Reasons />
    </section>
  )
}
