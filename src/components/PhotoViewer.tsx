import { useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import Dialog from './Dialog.tsx'
import Icon from './Icon.tsx'

const arrows = [
  { name: 'previous', step: -1, order: 'order-1', path: 'M15 5l-7 7 7 7' },
  { name: 'next', step: 1, order: 'order-3', path: 'M9 5l7 7-7 7' },
] as const

type Props = {
  photos: readonly { src: string; alt: string }[]
  index: number
  onChange: (index: number) => void
  onClose: () => void
}

export default function PhotoViewer({
  photos,
  index,
  onChange,
  onClose,
}: Props) {
  const { t } = useTranslation()
  const [direction, setDirection] = useState(1)
  const swipeStart = useRef(0)
  const photo = photos[index]

  const move = (step: number) => {
    setDirection(step)
    onChange((index + step + photos.length) % photos.length)
  }

  return (
    <Dialog
      aria-label={t('gallery.viewer')}
      onDismiss={onClose}
      onKeyDown={({ key }) => {
        if (key === 'ArrowLeft') move(-1)
        if (key === 'ArrowRight') move(1)
      }}
    >
      <figure className="flex h-[calc(100%-2rem)] flex-col items-center gap-4">
        <div
          className="relative min-h-0 w-full flex-1 touch-pan-y"
          onPointerDown={(event) => (swipeStart.current = event.clientX)}
          onPointerUp={(event) => {
            const distance = event.clientX - swipeStart.current
            if (Math.abs(distance) > 50) move(distance > 0 ? -1 : 1)
          }}
        >
          <img
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            draggable={false}
            style={{ '--from': `${direction * 6}%` } as CSSProperties}
            className="absolute inset-0 m-auto max-h-full max-w-full rounded-2xl motion-safe:animate-[drift_0.45s_ease-out]"
          />
        </div>
        <div className="relative z-10 flex items-center gap-6">
          <figcaption
            aria-live="polite"
            className="order-2 w-12 text-center text-sm text-white"
          >
            {index + 1} / {photos.length}
          </figcaption>
          {arrows.map(({ name, step, order, path }) => (
            <button
              key={name}
              type="button"
              aria-label={t(`gallery.${name}`)}
              onClick={() => move(step)}
              className={`grid size-12 cursor-pointer place-items-center rounded-full bg-black/30 text-white transition-colors hover:text-muted ${order}`}
            >
              <Icon>
                <path d={path} />
              </Icon>
            </button>
          ))}
        </div>
      </figure>
    </Dialog>
  )
}
