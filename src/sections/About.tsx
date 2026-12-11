import {
  m,
  useMotionValueEvent,
  useTransform,
  type Variants,
} from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import nude from '../assets/gallery/nude.webp'
import portraitSmallAvif from '../assets/portrait-768.avif'
import portraitSmall from '../assets/portrait-768.webp'
import portraitAvif from '../assets/portrait.avif'
import portrait from '../assets/portrait.webp'
import { useReducedMotion } from '../hooks/useReducedMotion.ts'
import { useSectionProgress } from '../hooks/useSectionProgress.ts'
import { useJumping } from '../lib/scroll.ts'

// Side labels start inside their dot so the longest German word fits a 360px phone.
const reasons = [
  ['easyCare', 'bottom-(--gap) left-0 w-(--wide) -translate-x-1/2'],
  ['confidence', '-top-(--lift) -left-(--in) w-(--label) -translate-y-1/2'],
  ['time', 'top-(--lift) -left-(--in) w-(--label) -translate-y-1/2'],
  ['safe', 'top-(--gap) left-0 w-(--wide) -translate-x-1/2'],
  ['personal', 'top-(--lift) -right-(--in) w-(--label) -translate-y-1/2'],
  ['lasting', '-top-(--lift) -right-(--in) w-(--label) -translate-y-1/2'],
] as const

const ease = [0.25, 0.1, 0.25, 1] as const

const portraitSizes =
  '(min-width: 64rem) 460px, (min-width: 48rem) calc(50vw - 52px), min(24rem, 100vw - 40px)'

function Reasons() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()

  const holder = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const progress = useSectionProgress(track, ['start start', 'end end'])
  const [steps, setSteps] = useState(1)
  const [revealed, setRevealed] = useState(false)
  useMotionValueEvent(progress, 'change', (p) => {
    const reached = Math.min(reasons.length, 1 + Math.floor(p * reasons.length))
    setSteps((before) => Math.max(before, reached))
    if (p >= 1) setRevealed(true)
  })
  const jumping = useJumping()
  const shown = reduced || jumping ? reasons.length : steps

  // After the first reveal the track collapses, so later scrolling doesn't hold on the circle.
  const [shrunk, setShrunk] = useState(false)
  const before = useRef<{ y: number; start: number; height: number }>(null)
  useEffect(() => {
    if (reduced || !revealed || shrunk || jumping) return
    const shrink = () => {
      const box = holder.current
      if (!box) return
      before.current = {
        y: window.scrollY,
        start: box.getBoundingClientRect().top + window.scrollY,
        height: box.offsetHeight,
      }
      setShrunk(true)
    }
    if (!('onscrollend' in window)) {
      let timer = 0
      const wait = () => {
        clearTimeout(timer)
        timer = window.setTimeout(shrink, 150)
      }
      wait()
      addEventListener('scroll', wait, { passive: true })
      return () => {
        clearTimeout(timer)
        removeEventListener('scroll', wait)
      }
    }
    const timer = window.setTimeout(shrink, 150)
    const restart = () => clearTimeout(timer)
    addEventListener('scroll', restart, { passive: true, once: true })
    addEventListener('scrollend', shrink)
    return () => {
      clearTimeout(timer)
      removeEventListener('scroll', restart)
      removeEventListener('scrollend', shrink)
    }
  }, [reduced, revealed, shrunk, jumping])
  useLayoutEffect(() => {
    const box = holder.current
    const was = before.current
    if (!shrunk || !box || !was) return
    before.current = null
    const removed = was.height - box.offsetHeight
    const inside = Math.min(removed, Math.max(0, was.y - was.start))
    window.scrollTo({ top: was.y - inside, behavior: 'instant' })
  }, [shrunk])

  const cover = useRef<HTMLDivElement>(null)
  const covered = useSectionProgress(cover, ['start end', 'start start'])
  const dim = useTransform(covered, [0, 1], [0, 0.3])
  const circleFade = useTransform(covered, [0.1, 0.55], [1, 0])

  const heading: Variants = {
    hidden: reduced ? { opacity: 1 } : { opacity: 0, y: 10 },
    shown: { opacity: 1, y: 0, transition: { duration: 1.4, ease } },
  }

  return (
    <div
      ref={holder}
      className={
        reduced
          ? 'bg-night'
          : `relative bg-night ${shrunk ? 'h-[200svh]' : 'h-[410svh]'}`
      }
    >
      {/* Hides a hairline that shows at the join on subpixel boundaries. */}
      <div
        aria-hidden="true"
        className={
          reduced ? 'hidden' : 'absolute inset-x-0 -top-px z-1 h-[3px] bg-night'
        }
      />
      <div
        ref={track}
        aria-hidden="true"
        data-jump-skip={reduced ? undefined : true}
        className={
          reduced
            ? undefined
            : `absolute inset-x-0 top-0 ${shrunk ? 'h-svh' : 'h-[310svh]'}`
        }
      />
      <div
        ref={cover}
        aria-hidden="true"
        className={reduced ? undefined : 'absolute inset-x-0 bottom-0 h-svh'}
      />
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
          className="absolute inset-0 h-full w-full object-cover [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[18%] bg-linear-to-b from-night"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[18%] bg-linear-to-t from-night"
        />
        {!reduced && (
          <m.div
            aria-hidden="true"
            style={{ opacity: dim }}
            className="pointer-events-none absolute inset-0 z-10 bg-shade"
          />
        )}
        <m.div
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.4 }}
          style={reduced ? undefined : { opacity: circleFade }}
          className="relative size-[calc(var(--r)*2)] shrink-0 [--dot:16px] [--gap:14px] [--in:6px] [--label:104px] [--lift:24px] [--r:clamp(88px,calc(88px+(100vw-360px)*0.45),112px)] [--wide:116px] md:[--dot:20px] md:[--gap:24px] md:[--in:8px] md:[--label:170px] md:[--lift:36px] md:[--r:180px] md:[--wide:230px] lg:[--dot:22px] lg:[--gap:26px] lg:[--in:10px] lg:[--label:210px] lg:[--lift:40px] lg:[--r:min(240px,30svh)] lg:[--wide:270px]"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-ivory"
          />
          <div className="absolute inset-0 grid place-items-center text-center">
            <m.h3
              variants={heading}
              className="w-[calc(var(--r)*1.5)] font-serif text-[calc(var(--r)*0.216)] leading-[1.15] italic"
            >
              {t('about.reasons.heading')}
            </m.h3>
          </div>
          <ul>
            {reasons.map(([key, place], i) => {
              const angle = (i * Math.PI) / 3
              const x = Math.sin(angle).toFixed(4)
              const y = (-Math.cos(angle)).toFixed(4)
              return (
                <m.li
                  key={key}
                  initial={false}
                  animate={{ opacity: i < shown ? 1 : 0 }}
                  transition={{ duration: jumping ? 0 : 0.6, ease }}
                  className="absolute size-0"
                  style={{
                    left: `calc(50% + var(--r) * ${x})`,
                    top: `calc(50% + var(--r) * ${y})`,
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute -top-[calc(var(--dot)/2)] -left-[calc(var(--dot)/2)] size-(--dot) rounded-full bg-ivory shadow-[0_0_0_3px_var(--color-shade)]"
                  />
                  <span
                    className={`absolute text-center text-[8px] leading-[1.5] tracking-[0.14em] uppercase md:text-[12px] md:tracking-[0.24em] lg:text-[13px] ${place}`}
                  >
                    {t(`about.reasons.item.${key}`)}
                  </span>
                </m.li>
              )
            })}
          </ul>
        </m.div>
      </div>
    </div>
  )
}

export default function About() {
  const { t } = useTranslation()

  return (
    <section
      id="o-mnie"
      className="relative z-10 rounded-t-[28px] border-t border-ivory/30 shadow-[0_-30px_60px_rgb(0_0_0/0.55)] md:rounded-t-[48px]"
    >
      <div className="relative rounded-[inherit]">
        <div aria-hidden="true" className="glass inset-0" />
        <div className="mx-auto grid w-full max-w-5xl items-center gap-14 px-5 pt-16 pb-24 md:grid-cols-2 md:gap-16 md:pt-20 md:pb-32">
          <div>
            <h2 className="font-serif text-4xl leading-tight text-white md:text-6xl">
              {t('about.heading')}
            </h2>
            <div aria-hidden="true" className="mt-5 h-px w-16 bg-gold" />
            <p className="mt-6 font-serif text-xl text-white italic md:text-2xl">
              {t('about.greeting')}
            </p>
            <p className="mt-6 max-w-md leading-relaxed font-light text-white md:text-lg">
              {t('about.body')}
            </p>
          </div>
          <div className="relative isolate mx-auto w-full max-w-sm md:max-w-none">
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 translate-2 rounded-[2px] border border-ivory/40 shadow-[0_0_6px_1px_var(--color-ivory),0_0_18px_6px_color-mix(in_srgb,var(--color-ivory)_55%,transparent),inset_0_0_6px_1px_var(--color-ivory)] md:translate-3"
            />
            <picture>
              <source
                type="image/avif"
                srcSet={`${portraitSmallAvif} 768w, ${portraitAvif} 1122w`}
                sizes={portraitSizes}
              />
              <img
                src={portrait}
                srcSet={`${portraitSmall} 768w, ${portrait} 1122w`}
                sizes={portraitSizes}
                alt={t('hero.photoAlt')}
                width={1122}
                height={1402}
                loading="lazy"
                className="block h-auto w-full rounded-[2px]"
              />
            </picture>
          </div>
        </div>
      </div>
      <Reasons />
    </section>
  )
}
