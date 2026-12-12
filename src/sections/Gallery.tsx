import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PhotoViewer from '../components/PhotoViewer.tsx'
import { useInView } from '../hooks/useInView.ts'
import blue from '../assets/gallery/blue.webp'
import butterfly from '../assets/gallery/butterfly.webp'
import french from '../assets/gallery/french.webp'
import leopard from '../assets/gallery/leopard.webp'
import nude from '../assets/gallery/nude.webp'
import orange from '../assets/gallery/orange.webp'

const photos = [
  { id: 'leopard', src: leopard, tilt: -4 },
  { id: 'orange', src: orange, tilt: 3 },
  { id: 'nude', src: nude, tilt: -2 },
  { id: 'blue', src: blue, tilt: 4 },
  { id: 'butterfly', src: butterfly, tilt: 2 },
  { id: 'french', src: french, tilt: -3 },
] as const

type RunProps = {
  copy?: boolean
  near: boolean
  onOpen: (index: number) => void
}

function Run({ copy = false, near, onOpen }: RunProps) {
  const { t } = useTranslation()

  return (
    <ul
      aria-hidden={copy || undefined}
      className={`flex shrink-0 gap-5 pr-5 md:gap-8 md:pr-8 ${copy ? 'ribbon-copy' : ''}`}
    >
      {photos.map(({ id, src, tilt }, index) => (
        <li
          key={id}
          style={{ rotate: `${tilt}deg` }}
          className="w-[max(14rem,22vw)] shrink-0"
        >
          <button
            type="button"
            tabIndex={copy ? -1 : undefined}
            // A clicked photo would get focus back from the viewer and unpin the gallery.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onOpen(index)}
            className="block w-full rounded-2xl transition-transform hover:scale-105"
          >
            <img
              loading={near ? 'eager' : 'lazy'}
              src={src}
              alt={copy ? '' : t(`gallery.photo.${id}`)}
              width={1179}
              height={1160}
              draggable={false}
              className="aspect-square h-auto w-full rounded-2xl object-cover shadow-lg"
            />
          </button>
        </li>
      ))}
    </ul>
  )
}

const phrases = 12

function Phrase() {
  const { t } = useTranslation()

  return (
    <div className="overflow-hidden pt-10 pb-4 font-serif text-2xl leading-normal tracking-wide italic md:pt-14 md:pb-6 md:text-4xl">
      <p className="phrase">
        {Array.from({ length: phrases }, (_, i) => (
          <span
            key={i}
            aria-hidden={i > 0 || undefined}
            className={i > 0 ? 'phrase-copy' : undefined}
          >
            {t('bookRing')}
            <span
              aria-hidden="true"
              className="phrase-copy px-[0.6em] text-gold"
            >
              ·
            </span>
          </span>
        ))}
      </p>
    </div>
  )
}

const nearby = { rootMargin: '1500px 0px' }

export default function Gallery() {
  const { t } = useTranslation()
  const [open, setOpen] = useState<number | null>(null)
  // Loads every photo together once near, not one by one as each slides in.
  const near = useInView('galeria', nearby)

  return (
    // The extra screen at the end is where About slides over the pinned gallery.
    <section
      id="galeria"
      className="gallery bg-deep pinnable:after:block pinnable:after:h-svh"
    >
      {/* Unpinned while a photo has keyboard focus, or About could hide it. */}
      <div className="relative pinnable:not-has-focus-visible:sticky pinnable:not-has-focus-visible:top-16">
        <h2 className="sr-only">{t('gallery.heading')}</h2>
        <Phrase />
        <div className="ribbon overflow-hidden">
          <div className="ribbon-track flex w-max py-6">
            <Run near={near} onOpen={setOpen} />
            <Run copy near={near} onOpen={setOpen} />
          </div>
        </div>
        <div
          aria-hidden="true"
          className="gallery-dim pointer-events-none absolute inset-0 bg-shade opacity-0"
        />
      </div>
      {open !== null && (
        <PhotoViewer
          photos={photos.map(({ id, src }) => ({
            src,
            alt: t(`gallery.photo.${id}`),
          }))}
          index={open}
          onChange={setOpen}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  )
}
