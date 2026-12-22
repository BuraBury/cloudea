import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import IconButton from '../IconButton.tsx'
import CloseIcon from '../icons/CloseIcon.tsx'
import PhotoArrows from './PhotoArrows.tsx'

const swipeDistance = 50

type Props = {
    photos: readonly { src: string; alt: string }[]
    index: number
    onChange: (index: number) => void
    onClose: () => void
}

export default function PhotoViewer({ photos, index, onChange, onClose }: Props) {
    const { t } = useTranslation()
    const dialog = useRef<HTMLDialogElement>(null)
    const swipeStart = useRef(0)
    const [direction, setDirection] = useState(1)
    const photo = photos[index]

    useLayoutEffect(() => {
        const element = dialog.current!
        element.showModal()
        // Otherwise the close button opens with a visible focus ring.
        element.focus()
        return () => element.close()
    }, [])

    const move = (step: 1 | -1) => {
        setDirection(step)
        onChange((index + step + photos.length) % photos.length)
    }

    return (
        <dialog
            ref={dialog}
            tabIndex={-1}
            aria-label={t('gallery.viewer')}
            onCancel={onClose}
            onKeyDown={({ key }) => {
                if (key === 'ArrowLeft') move(-1)
                if (key === 'ArrowRight') move(1)
            }}
            className="m-0 h-dvh max-h-none w-screen max-w-none flex-col gap-4 overflow-hidden bg-dark-brown p-gutter text-beige outline-none! open:flex"
        >
            <div className="flex justify-end">
                <IconButton label={t('close')} icon={<CloseIcon />} onClick={onClose} />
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
            {photos.length > 1 && (
                <PhotoArrows onMove={move}>
                    <p aria-live="polite" className="w-14 text-center">
                        {index + 1} / {photos.length}
                    </p>
                </PhotoArrows>
            )}
        </dialog>
    )
}
