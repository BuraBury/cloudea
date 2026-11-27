import { motion, type MotionValue } from 'motion/react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import blue from '../assets/gallery/blue.webp'
import butterfly from '../assets/gallery/butterfly.webp'
import french from '../assets/gallery/french.webp'
import leopard from '../assets/gallery/leopard.webp'
import nude from '../assets/gallery/nude.webp'
import orange from '../assets/gallery/orange.webp'
import { useSectionProgress, useShift } from '../hooks/useScrollMotion.ts'

// Each photo has its own tilt and drift distance, so they move at their own pace.
const photos = [
  { id: 'leopard', src: leopard, tilt: -4, drift: 60 },
  { id: 'orange', src: orange, tilt: 3, drift: 180 },
  { id: 'nude', src: nude, tilt: -2, drift: 100 },
  { id: 'blue', src: blue, tilt: 4, drift: 220 },
  { id: 'butterfly', src: butterfly, tilt: 2, drift: 140 },
  { id: 'french', src: french, tilt: -3, drift: 80 },
] as const

function Photo({
  id,
  src,
  tilt,
  drift,
  progress,
}: (typeof photos)[number] & { progress: MotionValue<number> }) {
  const { t } = useTranslation()
  const y = useShift(progress, drift, 0, { input: [0, 0.6] })

  return (
    <motion.li style={{ y, rotate: tilt }} className="will-change-transform">
      <img
        src={src}
        alt={t(`gallery.photo.${id}`)}
        width={1179}
        height={1160}
        loading="lazy"
        className="aspect-square h-auto w-full rounded-2xl object-cover shadow-lg"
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
        <ul className="mt-16 grid grid-cols-2 gap-5 md:grid-cols-3 md:gap-8 lg:px-24">
          {photos.map((photo) => (
            <Photo key={photo.id} progress={progress} {...photo} />
          ))}
        </ul>
      </div>
    </section>
  )
}
