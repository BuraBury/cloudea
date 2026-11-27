import { motion, useTransform, type MotionValue } from 'motion/react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import portrait from '../assets/portrait.webp'
import { useSectionProgress, useShift } from '../hooks/useScrollMotion.ts'

const nameStyle = 'block pl-[4vw] text-[27vw]'
const taglineStyle = 'block pr-[4vw] text-right text-[15vw] italic'

/**
 * A beige copy of the tagline, cut to the shape of the portrait, so the letters
 * turn light only where they cross it. The mask has to match the photo's desktop
 * size and position below. On phones the two never overlap.
 */
function TaglineOverPhoto({
  x,
  photoY,
}: {
  x: MotionValue<string>
  photoY: MotionValue<string>
}) {
  const { t } = useTranslation()
  const maskPosition = useTransform(photoY, (y) => `50% calc(100% + ${y})`)

  return (
    <motion.div
      aria-hidden="true"
      data-testid="tagline-over-photo"
      style={{ maskImage: `url(${portrait})`, maskPosition }}
      className="pointer-events-none absolute inset-0 z-20 pt-20 font-serif leading-[0.85] mask-no-repeat mask-size-[56svh_70svh] max-md:hidden"
    >
      {/* Invisible, only to put the tagline at the same height. */}
      <span className={`invisible ${nameStyle}`}>{t('brand.name')}</span>
      <motion.span
        style={{ x }}
        className={`text-beige drop-shadow-[0_0_10px_rgb(20_17_15/0.55)] ${taglineStyle}`}
      >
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

  return (
    <section
      ref={ref}
      id="start"
      className="relative flex h-svh min-h-144 flex-col overflow-hidden pt-20"
    >
      <h1 className="font-serif leading-[0.85]">
        <motion.span style={{ x: left }} className={nameStyle}>
          {t('brand.name')}
        </motion.span>
        {/* Sits in front of the photo; "Cloudea" sits behind it. */}
        <motion.span
          style={{ x: right }}
          className={`relative z-10 ${taglineStyle}`}
        >
          {t('brand.tagline')}
        </motion.span>
      </h1>
      <TaglineOverPhoto x={right} photoY={photo} />
      <motion.img
        style={{ y: photo }}
        src={portrait}
        alt={t('hero.photoAlt')}
        width={1122}
        height={1402}
        fetchPriority="high"
        className="mt-auto min-h-0 w-full flex-1 object-contain object-bottom md:absolute md:bottom-0 md:left-1/2 md:ml-[-28svh] md:h-[70svh] md:w-[56svh]"
      />
    </section>
  )
}
