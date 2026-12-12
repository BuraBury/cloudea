import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import butterfly from '../assets/gallery/butterfly.webp'
import french from '../assets/gallery/french.webp'
import galaxy from '../assets/gallery/galaxy.webp'
import glitter from '../assets/gallery/glitter.webp'
import leopard from '../assets/gallery/leopard.webp'
import nude from '../assets/gallery/nude.webp'
import ombre from '../assets/gallery/ombre.webp'
import orange from '../assets/gallery/orange.webp'
import pedicure from '../assets/gallery/pedicure.webp'
import pink from '../assets/gallery/pink.webp'
import PhotoViewer from '../components/PhotoViewer.tsx'
import { useInView } from '../hooks/useInView.ts'

const photos = [
  { id: 'leopard', src: leopard, tilt: -4 },
  { id: 'orange', src: orange, tilt: 3 },
  { id: 'nude', src: nude, tilt: -2 },
  { id: 'galaxy', src: galaxy, tilt: 4 },
  { id: 'french', src: french, tilt: -3 },
  { id: 'butterfly', src: butterfly, tilt: 2 },
  { id: 'pink', src: pink, tilt: -4 },
  { id: 'ombre', src: ombre, tilt: 3 },
  { id: 'glitter', src: glitter, tilt: -2 },
  { id: 'pedicure', src: pedicure, tilt: 4 },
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
          className="ribbon-photo shrink-0"
        >
          <button
            type="button"
            tabIndex={copy ? -1 : undefined}
            // A clicked photo would get focus back from the viewer and stop the ribbon.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onOpen(index)}
            className="block w-full cursor-pointer rounded-2xl transition-transform hover:scale-105"
          >
            <img
              loading={near ? 'eager' : 'lazy'}
              src={src}
              alt={copy ? '' : t(`gallery.photo.${id}`)}
              draggable={false}
              className="aspect-square w-full rounded-2xl object-cover shadow-lg"
            />
          </button>
        </li>
      ))}
    </ul>
  )
}

export default function Gallery() {
  const { t } = useTranslation()
  const [open, setOpen] = useState<number | null>(null)
  // Loads every photo together once near, not one by one as each slides in.
  const near = useInView('galeria', '1500px 0px', false)

  return (
    <section
      id="galeria"
      aria-labelledby="galeria-heading"
      className="section bg-beige px-0"
    >
      <h2 id="galeria-heading" className="sr-only">
        {t('gallery.heading')}
      </h2>
      <div className="ribbon @container -my-10 overflow-hidden">
        <div className="ribbon-track flex w-max py-10">
          <Run near={near} onOpen={setOpen} />
          <Run copy near={near} onOpen={setOpen} />
        </div>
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
