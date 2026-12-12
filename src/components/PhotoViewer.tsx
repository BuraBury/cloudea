import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import IconButton from './IconButton.tsx'
import ArrowIcon from './icons/ArrowIcon.tsx'
import CloseIcon from './icons/CloseIcon.tsx'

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
        <IconButton
          label={t('gallery.close')}
          icon={<CloseIcon />}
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
          className="absolute inset-0 m-auto max-h-full max-w-full motion-safe:animate-[drift_0.45s_ease-out]"
        />
      </div>
      <div className="flex items-center justify-center gap-6">
        <IconButton
          label={t('gallery.previous')}
          icon={<ArrowIcon direction="left" />}
          onClick={() => move(-1)}
        />
        <p aria-live="polite" className="w-14 text-center">
          {index + 1} / {photos.length}
        </p>
        <IconButton
          label={t('gallery.next')}
          icon={<ArrowIcon />}
          onClick={() => move(1)}
        />
      </div>
    </dialog>
  )
}
