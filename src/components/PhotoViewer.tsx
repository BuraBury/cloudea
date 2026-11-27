import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Dialog from './Dialog.tsx'

const seconds = 0.6

// Going forwards, the current photo drops away to the left, tipping over as it
// falls, while the new one slides in from the right. Going back mirrors it.
// `direction` is 1 or -1.
const slide = {
  enter: (direction: number) => ({
    x: `${direction * 100}%`,
    y: '0%',
    rotate: 0,
    opacity: 1,
    zIndex: 0,
  }),
  center: { x: '0%', y: '0%', rotate: 0, opacity: 1, zIndex: 0 },
  // In front of the new photo, and speeding up the way a falling thing does.
  exit: (direction: number) => ({
    x: `${direction * -70}%`,
    y: '60%',
    rotate: direction * -25,
    opacity: 0,
    zIndex: 1,
    transition: {
      duration: seconds,
      ease: 'easeIn' as const,
      zIndex: { duration: 0 },
    },
  }),
}

const arrows = {
  previous: { step: -1, order: 'order-1', path: 'M15 5l-7 7 7 7' },
  next: { step: 1, order: 'order-3', path: 'M9 5l7 7-7 7' },
} as const

type Props = {
  photos: readonly { src: string; alt: string }[]
  index: number
  onChange: (index: number) => void
  onClose: () => void
}

/** One photo at full size, with the others a click, key press or swipe away. */
export default function PhotoViewer({
  photos,
  index,
  onChange,
  onClose,
}: Props) {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const [direction, setDirection] = useState(1)
  const swipeStart = useRef<number | null>(null)
  const photo = photos[index]

  // Wraps around at both ends.
  const move = (step: number) => {
    setDirection(step)
    onChange((index + step + photos.length) % photos.length)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') move(-1)
      if (event.key === 'ArrowRight') move(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <Dialog label={t('gallery.viewer')} onClose={onClose}>
      <figure className="flex h-[calc(100%-2rem)] flex-col items-center gap-4">
        {/* Both photos share this space while one slides over to the other. */}
        <div
          className="relative min-h-0 w-full flex-1 touch-pan-y"
          onPointerDown={(event) => (swipeStart.current = event.clientX)}
          onPointerUp={(event) => {
            if (swipeStart.current === null) return
            const distance = event.clientX - swipeStart.current
            swipeStart.current = null
            if (Math.abs(distance) > 50) move(distance > 0 ? -1 : 1)
          }}
        >
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={photo.src}
              custom={direction}
              variants={reduced ? undefined : slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: seconds, ease: 'easeOut' }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <img
                src={photo.src}
                alt={photo.alt}
                draggable={false}
                /* Rounded twice: some browsers drop the radius of a moving
                   picture for a moment, but keep a clip path. */
                className="max-h-full max-w-full rounded-2xl object-contain [clip-path:inset(0_round_var(--radius-2xl))]"
              />
            </motion.div>
          </AnimatePresence>
        </div>
        {/* The arrows sit under the photo, either side of the counter. */}
        <div className="relative z-10 flex items-center gap-6">
          <figcaption
            aria-live="polite"
            className="order-2 w-12 text-center text-sm text-taupe-dark"
          >
            {index + 1} / {photos.length}
          </figcaption>
          {Object.entries(arrows).map(([name, arrow]) => (
            <button
              key={name}
              type="button"
              aria-label={t(`gallery.${name as keyof typeof arrows}`)}
              onClick={() => move(arrow.step)}
              className={`grid size-12 cursor-pointer place-items-center rounded-full bg-black/30 text-white transition-colors hover:text-brown ${arrow.order}`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-6"
              >
                <path d={arrow.path} />
              </svg>
            </button>
          ))}
        </div>
      </figure>
    </Dialog>
  )
}
