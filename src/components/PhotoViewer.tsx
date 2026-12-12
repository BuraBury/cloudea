import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'

type RoundButtonProps = { label: string; path: string; onClick: () => void }

function RoundButton({ label, path, onClick }: RoundButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-12 cursor-pointer place-items-center rounded-full border border-current transition-colors duration-300 hover:text-blue"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-6"
      >
        <path d={path} />
      </svg>
    </button>
  )
}

const swipeDistance = 50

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
  const ref = useRef<HTMLDialogElement>(null)
  const swipeStart = useRef(0)
  const [direction, setDirection] = useState(1)
  const photo = photos[index]

  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    // Otherwise the close button opens with a visible focus ring.
    dialog.focus()
    return () => dialog.close()
  }, [])

  const move = (step: number) => {
    setDirection(step)
    onChange((index + step + photos.length) % photos.length)
  }

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-label={t('gallery.viewer')}
      onCancel={onClose}
      onKeyDown={({ key }) => {
        if (key === 'ArrowLeft') move(-1)
        if (key === 'ArrowRight') move(1)
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none flex-col gap-4 overflow-hidden bg-dark-brown p-5 text-beige outline-none! open:flex"
    >
      <div className="flex justify-end">
        <RoundButton
          label={t('gallery.close')}
          path="M6 6l12 12M18 6L6 18"
          onClick={onClose}
        />
      </div>
      <div
        className="relative min-h-0 flex-1 touch-pan-y"
        onPointerDown={(event) => (swipeStart.current = event.clientX)}
        onPointerUp={(event) => {
          const distance = event.clientX - swipeStart.current
          if (Math.abs(distance) > swipeDistance) move(distance > 0 ? -1 : 1)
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
      <div className="flex items-center justify-center gap-6">
        <RoundButton
          label={t('gallery.previous')}
          path="M15 5l-7 7 7 7"
          onClick={() => move(-1)}
        />
        <p aria-live="polite" className="w-14 text-center">
          {index + 1} / {photos.length}
        </p>
        <RoundButton
          label={t('gallery.next')}
          path="M9 5l7 7-7 7"
          onClick={() => move(1)}
        />
      </div>
    </dialog>
  )
}
