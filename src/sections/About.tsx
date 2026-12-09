import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  type TargetAndTransition,
  type Variants,
} from 'motion/react'
import { useRef, useState } from 'react'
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

  // The circle stays pinned to the screen while the page scrolls past a tall
  // track. The first reason is there from the start; the track is split into
  // one step for each of the others plus a last one in which the full circle
  // rests before the page moves on. Each step brings in the next dot;
  // scrolling back takes them away again.
  const track = useRef<HTMLDivElement>(null)
  const progress = useSectionProgress(track, ['start start', 'end end'])
  const [steps, setSteps] = useState(1)
  useMotionValueEvent(progress, 'change', (p) =>
    setSteps(Math.min(reasons.length, 1 + Math.floor(p * reasons.length))),
  )
  // With reduced motion nothing is pinned and everything is there at once.
  const shown = reduced ? reasons.length : steps

  const heading: Variants = {
    hidden: reduced ? { opacity: 1 } : { opacity: 0, y: 10 },
    shown: { opacity: 1, y: 0, transition: { duration: 1.4, ease } },
  }

  return (
    <div ref={track} className={reduced ? undefined : 'h-[310svh]'}>
      <div
        className={`photo-veil flex items-center justify-center overflow-hidden px-2 ${
          reduced
            ? 'min-h-[36rem] py-36 md:min-h-[48rem]'
            : 'sticky top-0 h-svh pt-16'
        }`}
      >
        <img
          src={nude}
          alt=""
          width={1179}
          height={1164}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* Sized so the side labels still fit a 360px phone; the circle grows
            with wider phones, then in two steps for tablets and computers,
            where it is also held to the screen height. The heading scales
            with the circle. Placement uses left/top only, so the fades are
            free to use opacity. */}
        <motion.div
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.4 }}
          className="relative size-[calc(var(--r)*2)] shrink-0 [--dot:16px] [--gap:14px] [--in:6px] [--label:104px] [--lift:24px] [--r:clamp(88px,calc(88px+(100vw-360px)*0.45),112px)] [--wide:116px] md:[--dot:20px] md:[--gap:24px] md:[--in:8px] md:[--label:170px] md:[--lift:36px] md:[--r:180px] md:[--wide:230px] lg:[--dot:22px] lg:[--gap:26px] lg:[--in:10px] lg:[--label:210px] lg:[--lift:40px] lg:[--r:min(240px,30svh)] lg:[--wide:270px]"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-ivory"
          />
          <div className="absolute inset-0 grid place-items-center text-center">
            <motion.h3
              variants={heading}
              className="w-[calc(var(--r)*1.5)] font-serif text-[calc(var(--r)*0.216)] leading-[1.15] italic"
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
                  initial={false}
                  animate={{ opacity: i < shown ? 1 : 0 }}
                  transition={{ duration: 0.6, ease }}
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
                    className={`absolute text-center text-[8px] leading-[1.5] tracking-[0.14em] uppercase md:text-[12px] md:tracking-[0.24em] lg:text-[13px] ${place}`}
                  >
                    {t(`about.reasons.item.${key}`)}
                  </span>
                </motion.li>
              )
            })}
          </ul>
        </motion.div>
      </div>
    </div>
  )
}

// A long, soft ease-out for the reveal: quick to start, slow to settle, never
// overshooting.
const settle = [0.22, 1, 0.36, 1] as const

/**
 * A heading whose words rise one after another from behind an invisible edge
 * below them. Screen readers get the plain text.
 */
function RisingWords({ text, className }: { text: string; className: string }) {
  const reduced = useReducedMotion()
  const word: Variants = {
    hidden: { y: '110%' },
    shown: (i: number) => ({
      y: '0%',
      transition: { duration: 1.1, ease: settle, delay: 0.1 * i },
    }),
  }

  return (
    <motion.h2
      aria-label={text}
      initial={reduced ? false : 'hidden'}
      whileInView="shown"
      viewport={{ once: true, amount: 0.8 }}
      className={className}
    >
      {text.split(' ').map((part, i) => (
        <span key={i} aria-hidden="true">
          {i > 0 && ' '}
          {/* Room below the line, so letters like "j" and "ę" are not cut. */}
          <span className="-mb-[0.15em] inline-block overflow-hidden pb-[0.15em] align-bottom">
            <motion.span variants={word} custom={i} className="inline-block">
              {part}
            </motion.span>
          </span>
        </span>
      ))}
    </motion.h2>
  )
}

export default function About() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const progress = useSectionProgress(ref)
  const photo = useShift(progress, 60, -60)

  // Everything in the introduction arrives once, as it comes into view.
  const arrive = (delay: number, from: TargetAndTransition) =>
    reduced
      ? {}
      : {
          initial: from,
          whileInView: { opacity: 1, y: 0, scaleX: 1 },
          viewport: { once: true, amount: 0.6 },
          transition: { duration: 1.2, ease: settle, delay },
        }

  return (
    // The card that slides up over the pinned hero: on top of it, opaque,
    // with rounded top corners and a soft shadow cast upwards onto it.
    <section
      ref={ref}
      id="o-mnie"
      className="relative z-10 rounded-t-[28px] border-t border-ivory/10 bg-night shadow-[0_-30px_60px_rgb(0_0_0/0.55)] md:rounded-t-[48px]"
    >
      <div className="mx-auto grid w-full max-w-5xl items-center gap-14 px-5 pt-28 pb-24 md:grid-cols-2 md:gap-16 md:pb-32">
        <div>
          <RisingWords
            text={t('about.heading')}
            className="font-serif text-4xl leading-tight text-ivory md:text-6xl"
          />
          <motion.div
            {...arrive(0.5, { scaleX: 0 })}
            aria-hidden="true"
            className="mt-5 h-px w-16 origin-left bg-wine"
          />
          <motion.p
            {...arrive(0.7, { opacity: 0, y: 16 })}
            className="mt-6 font-serif text-xl text-ivory/90 italic md:text-2xl"
          >
            {t('about.greeting')}
          </motion.p>
          <motion.p
            {...arrive(0.9, { opacity: 0, y: 16 })}
            className="mt-6 max-w-md leading-relaxed font-light text-muted md:text-lg"
          >
            {t('about.body')}
          </motion.p>
        </div>
        {/* Its own layer, so moving it leaves no trails on the background.
            It also starts the reveal: a fully covered portrait does not count
            as on screen, so it could not start its own. */}
        <motion.div
          style={{ y: photo }}
          initial={reduced ? false : 'hidden'}
          whileInView="shown"
          viewport={{ once: true, amount: 0.3 }}
          className="relative isolate mx-auto w-full max-w-sm will-change-transform md:max-w-none"
        >
          {/* The thin frame appears once the portrait is uncovered. */}
          <motion.div
            variants={{
              hidden: { opacity: 0 },
              shown: {
                opacity: 1,
                transition: { duration: 1.2, ease: settle, delay: 1.3 },
              },
            }}
            aria-hidden="true"
            className="absolute inset-0 -z-10 translate-2 rounded-[2px] border border-ivory/40 md:translate-3"
          />
          {/* The portrait is uncovered from the bottom up, like a curtain
              rising, while it settles from slightly enlarged. */}
          <motion.div
            variants={{
              hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
              shown: {
                clipPath: 'inset(0% 0% 0% 0%)',
                transition: { duration: 1.6, ease: settle },
              },
            }}
            className="overflow-hidden rounded-[2px]"
          >
            <motion.img
              variants={{
                hidden: { scale: 1.12 },
                shown: {
                  scale: 1,
                  transition: { duration: 2, ease: settle },
                },
              }}
              src={portrait}
              alt={t('hero.photoAlt')}
              width={1122}
              height={1402}
              loading="lazy"
              className="block h-auto w-full"
            />
          </motion.div>
        </motion.div>
      </div>
      <Reasons />
    </section>
  )
}
