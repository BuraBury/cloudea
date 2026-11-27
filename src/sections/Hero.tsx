import { motion, useTransform, type MotionValue } from 'motion/react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import portrait from '../assets/portrait.webp'
import { useSectionProgress, useShift } from '../hooks/useScrollMotion.ts'

// Two layouts. In wide windows (the `wide` variant) the tagline sits right under
// the name. In squarer ones that would cover the face, so the tagline moves to
// the foot of the screen. Sizes are capped by height so both fit on one screen.
const nameStyle =
  'block pl-[4vw] text-[min(22vw,25svh)] wide:text-[min(22vw,44svh)] wide:leading-[1.08]'
const taglineStyle =
  'absolute inset-x-0 bottom-24 block text-center text-[min(15vw,14svh)] md:bottom-[3svh] md:text-[min(11.5vw,14svh)] wide:relative wide:inset-x-auto wide:bottom-auto wide:pr-[4vw] wide:text-right wide:text-[min(12vw,24svh)] [@media(max-height:40rem)]:wide:pr-44'
const overPhotoStyle =
  'pointer-events-none absolute inset-0 z-20 font-display leading-[0.85] mask-no-repeat'
const beigeStyle = `text-beige drop-shadow-[0_0_10px_rgb(20_17_15/0.55)] ${taglineStyle}`

// The photo's size and distance from the top in the stacked layout, relative to
// the space under the name. It is 21% larger than that space and runs off the
// bottom of the screen. The photo and its mask must use the same values.
const stackedSize =
  'mask-size-[min(121cqw,96.8cqh)_min(151.2cqw,121cqh)]' as const
const stackedTop = 'max(0px, 100cqh - min(151.2cqw, 121cqh))'

/**
 * A beige copy of the tagline, cut to the shape of the portrait, so the letters
 * turn light only where they cross it. Each layout has its own copy, because the
 * mask has to match the photo's size and position in that layout.
 */
function TaglineOverPhoto({
  layout,
  x,
  photoY,
}: {
  layout: 'wide' | 'stacked'
  x: MotionValue<string>
  photoY: MotionValue<string>
}) {
  const { t } = useTranslation()
  const wide = layout === 'wide'
  const maskPosition = useTransform(photoY, (y) =>
    wide ? `50% calc(100% + ${y})` : `50% calc(${stackedTop} + ${y})`,
  )

  return (
    <motion.div
      aria-hidden="true"
      data-testid={`tagline-over-photo-${layout}`}
      style={{ maskImage: `url(${portrait})`, maskPosition }}
      className={`${overPhotoStyle} ${
        wide
          ? 'hidden pt-20 mask-size-[67.8svh_84.7svh] wide:block'
          : `${stackedSize} wide:hidden`
      }`}
    >
      {/* Invisible, only to put the wide tagline at the same height. */}
      {wide && (
        <span className={`invisible ${nameStyle}`}>{t('brand.name')}</span>
      )}
      <motion.span style={{ x }} className={beigeStyle}>
        {t('brand.tagline')}
      </motion.span>
    </motion.div>
  )
}

export default function Hero() {
  const { t } = useTranslation()
  const ref = useRef<HTMLElement>(null)
  const progress = useSectionProgress(ref, ['start start', 'end start'])
  const left = useShift(progress, 0, -40, { unit: 'vw' })
  const right = useShift(progress, 0, 40, { unit: 'vw' })
  // Only ever moves down, so the cut-off edge of the photo stays hidden.
  const photo = useShift(progress, 0, 160)
  // Appears with the first bit of scrolling. Until then the foot of the section
  // is the foot of the screen, so there is no edge to hide. A function, because
  // the range form is handed to the browser's own scroll animation, which left
  // the fade partly visible before any scrolling.
  const fade = useTransform(progress, (p) => Math.min(1, p / 0.12))

  return (
    <section
      ref={ref}
      id="start"
      className="relative flex h-svh min-h-144 flex-col overflow-hidden pt-20"
    >
      {/* When the screen is taller than the photo needs, the spare space goes
          above the name, so the name and the photo stay together. */}
      <h1 className="mt-auto font-display text-brown leading-[0.85] md:mx-auto md:w-fit wide:mx-0 wide:mt-0 wide:w-auto">
        <motion.span style={{ x: left }} className={nameStyle}>
          {t('brand.name')}
        </motion.span>
        {/* Sits in front of the photo; "Cloudea" sits behind it. */}
        <motion.span style={{ x: right }} className={`z-10 ${taglineStyle}`}>
          {t('brand.tagline')}
        </motion.span>
      </h1>
      <TaglineOverPhoto layout="wide" x={right} photoY={photo} />
      {/* Stacked layout: the photo overlaps the foot of the name a little. In
          wide windows the wrapper steps aside. */}
      <div className="@container-size relative -mt-[min(7vw,8svh)] max-h-[151.2vw] min-h-0 flex-1 wide:@container-normal wide:static wide:mt-0 wide:max-h-none">
        <motion.img
          style={{ y: photo }}
          src={portrait}
          alt={t('hero.photoAlt')}
          width={1122}
          height={1402}
          fetchPriority="high"
          className="absolute top-[max(0px,100cqh-min(151.2cqw,121cqh))] left-1/2 ml-[calc(min(121cqw,96.8cqh)/-2)] h-[min(151.2cqw,121cqh)] w-[min(121cqw,96.8cqh)] max-w-none wide:top-auto wide:bottom-0 wide:ml-[-33.9svh] wide:h-[84.7svh] wide:w-[67.8svh]"
        />
        <TaglineOverPhoto layout="stacked" x={right} photoY={photo} />
      </div>
      {/* Melts the photo and the glow into the next section. It sits under the
          tagline, so the lettering stays crisp. */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: fade }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-5 h-[35svh] bg-linear-to-t from-cream from-5% to-transparent"
      />
    </section>
  )
}
