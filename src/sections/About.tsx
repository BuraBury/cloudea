import { useState, type AnimationEvent, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import nude from '../assets/gallery/nude.webp'
import portraitSmallAvif from '../assets/portrait-768.avif'
import portraitSmall from '../assets/portrait-768.webp'
import portraitAvif from '../assets/portrait.avif'
import portrait from '../assets/portrait.webp'

// Side labels start inside their dot so the longest German word fits a 360px phone.
const reasons = [
  ['easyCare', 'bottom-(--gap) left-0 w-(--wide) -translate-x-1/2'],
  ['confidence', '-top-(--lift) -left-(--in) w-(--label) -translate-y-1/2'],
  ['time', 'top-(--lift) -left-(--in) w-(--label) -translate-y-1/2'],
  ['safe', 'top-(--gap) left-0 w-(--wide) -translate-x-1/2'],
  ['personal', 'top-(--lift) -right-(--in) w-(--label) -translate-y-1/2'],
  ['lasting', '-top-(--lift) -right-(--in) w-(--label) -translate-y-1/2'],
] as const

const portraitSizes =
  '(min-width: 64rem) 460px, (min-width: 48rem) calc(50vw - 52px), min(24rem, 100vw - 40px)'

type ReasonProps = { index: number; label: string; place: string }

function Reason({ index, label, place }: ReasonProps) {
  const [shown, setShown] = useState(false)

  // Both events also fire while scrolling back up, so the opacity tells if it had appeared.
  const keepOnceShown = ({ currentTarget }: AnimationEvent) => {
    if (Number(getComputedStyle(currentTarget).opacity) > 0.5) setShown(true)
  }

  return (
    <li
      style={{ '--i': index } as CSSProperties}
      onAnimationStart={keepOnceShown}
      onAnimationEnd={keepOnceShown}
      className={`absolute top-[calc(50%-var(--r)*cos(var(--i)*60deg))] left-[calc(50%+var(--r)*sin(var(--i)*60deg))] size-0 ${shown ? '' : 'reason'}`}
    >
      <span
        aria-hidden="true"
        className="absolute -top-[calc(var(--dot)/2)] -left-[calc(var(--dot)/2)] size-(--dot) rounded-full bg-ivory shadow-[0_0_0_3px_var(--color-shade)]"
      />
      <span
        className={`absolute text-center text-[8px] leading-[1.5] tracking-[0.14em] uppercase md:text-[12px] md:tracking-[0.24em] lg:text-[13px] ${place}`}
      >
        {label}
      </span>
    </li>
  )
}

function Reasons() {
  const { t } = useTranslation()

  return (
    <div className="reasons relative bg-night motion-safe:h-[300svh]">
      {/* Hides a hairline that shows at the join on subpixel boundaries. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -top-px z-1 h-[3px] bg-night"
      />
      <div className="photo-veil sticky top-0 flex h-svh items-center justify-center overflow-hidden px-2 pt-16 motion-reduce:relative motion-reduce:h-auto motion-reduce:py-36">
        <img
          src={nude}
          alt=""
          width={1179}
          height={1164}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="reasons-dim pointer-events-none absolute inset-0 z-10 bg-shade opacity-0"
        />
        <div className="reasons-circle relative size-[calc(var(--r)*2)] shrink-0 [--dot:16px] [--gap:14px] [--in:6px] [--label:104px] [--lift:24px] [--r:clamp(88px,calc(88px+(100vw-360px)*0.45),112px)] [--wide:116px] md:[--dot:20px] md:[--gap:24px] md:[--in:8px] md:[--label:170px] md:[--lift:36px] md:[--r:180px] md:[--wide:230px] lg:[--dot:22px] lg:[--gap:26px] lg:[--in:10px] lg:[--label:210px] lg:[--lift:40px] lg:[--r:min(240px,30svh)] lg:[--wide:270px]">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-ivory"
          />
          <div className="absolute inset-0 grid place-items-center text-center">
            <h3 className="w-[calc(var(--r)*1.5)] font-serif text-[calc(var(--r)*0.216)] leading-[1.15] italic">
              {t('about.reasons.heading')}
            </h3>
          </div>
          <ul>
            {reasons.map(([key, place], i) => (
              <Reason
                key={key}
                index={i}
                label={t(`about.reasons.item.${key}`)}
                place={place}
              />
            ))}
          </ul>
        </div>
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
