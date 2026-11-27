import { motion, type MotionValue } from 'motion/react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import Placeholder from '../components/Placeholder.tsx'
import { useSectionProgress, useShift } from '../hooks/useScrollMotion.ts'

// Each photo has its own tilt and drift distance, so they move at their own pace.
const photos = [
  { tilt: -4, drift: 60 },
  { tilt: 3, drift: 180 },
  { tilt: -2, drift: 100 },
  { tilt: 4, drift: 220 },
  { tilt: 2, drift: 140 },
  { tilt: -3, drift: 80 },
  { tilt: 3, drift: 200 },
  { tilt: -4, drift: 120 },
]

function Photo({
  number,
  tilt,
  drift,
  progress,
}: (typeof photos)[number] & {
  number: number
  progress: MotionValue<number>
}) {
  const { t } = useTranslation()
  const y = useShift(progress, drift, 0, { input: [0, 0.6] })

  return (
    <motion.li style={{ y, rotate: tilt }} className="will-change-transform">
      <Placeholder
        label={t('gallery.photo', { number })}
        className="aspect-3/4"
      />
    </motion.li>
  )
}

export default function Gallery() {
  const { t } = useTranslation()
  const ref = useRef<HTMLElement>(null)
  const progress = useSectionProgress(ref)

  return (
    <section ref={ref} id="galeria" className="py-24">
      <div className="mx-auto max-w-5xl px-5">
        <h2 className="text-center font-display text-6xl text-taupe uppercase md:text-8xl">
          {t('gallery.heading')}
        </h2>
        <ul className="mt-16 grid grid-cols-2 gap-5 md:grid-cols-4 md:gap-8 lg:pr-24">
          {photos.map((photo, index) => (
            <Photo
              key={index}
              number={index + 1}
              progress={progress}
              {...photo}
            />
          ))}
        </ul>
      </div>
    </section>
  )
}
