import { motion, type MotionValue } from 'motion/react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import PhotoViewer from '../components/PhotoViewer.tsx'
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
  onOpen,
}: (typeof photos)[number] & {
  progress: MotionValue<number>
  onOpen: (button: HTMLButtonElement) => void
}) {
  const { t } = useTranslation()
  const y = useShift(progress, drift, 0, { input: [0, 0.6] })

  return (
    <motion.li style={{ y, rotate: tilt }} className="will-change-transform">
      <button
        type="button"
        onClick={(event) => onOpen(event.currentTarget)}
        className="block w-full rounded-2xl transition-transform hover:scale-105"
      >
        <img
          src={src}
          alt={t(`gallery.photo.${id}`)}
          width={1179}
          height={1160}
          loading="lazy"
          className="aspect-square h-auto w-full rounded-2xl object-cover shadow-lg"
        />
      </button>
    </motion.li>
  )
}

export default function Gallery() {
  const { t } = useTranslation()
  const ref = useRef<HTMLElement>(null)
  const progress = useSectionProgress(ref)
  // The giant heading slides across, mirroring the services one: left to right.
  const bannerRef = useRef<HTMLDivElement>(null)
  const bannerProgress = useSectionProgress(bannerRef)
  const slide = useShift(bannerProgress, -60, 30, { unit: 'vw' })
  const [open, setOpen] = useState<number | null>(null)
  // The photo that was clicked, to put keyboard focus back on it.
  const opener = useRef<HTMLButtonElement>(null)

  const close = () => {
    setOpen(null)
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
  }

  return (
    <section ref={ref} id="galeria" className="pt-4 pb-24">
      {/* The same giant lettering as the services heading. */}
      <div ref={bannerRef}>
        <motion.h2
          style={{ x: slide }}
          className="text-right font-display text-[24vw] leading-none whitespace-nowrap text-brown uppercase"
        >
          {t('gallery.heading')}
        </motion.h2>
      </div>
      <div className="mx-auto max-w-5xl px-5">
        <ul className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-3 md:gap-8 lg:px-24">
          {photos.map((photo, index) => (
            <Photo
              key={photo.id}
              progress={progress}
              onOpen={(button) => {
                opener.current = button
                setOpen(index)
              }}
              {...photo}
            />
          ))}
        </ul>
        {open !== null && (
          <PhotoViewer
            photos={photos.map(({ id, src }) => ({
              src,
              alt: t(`gallery.photo.${id}`),
            }))}
            index={open}
            onChange={setOpen}
            onClose={close}
          />
        )}
      </div>
    </section>
  )
}
