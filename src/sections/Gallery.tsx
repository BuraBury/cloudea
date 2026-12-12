import { useRef, useState } from 'react'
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
import IconButton from '../components/IconButton.tsx'
import ArrowIcon from '../components/icons/ArrowIcon.tsx'
import PearlCanvas from '../components/PearlCanvas.tsx'
import PhotoViewer from '../components/PhotoViewer.tsx'

const photos = [
  { id: 'leopard', src: leopard },
  { id: 'orange', src: orange },
  { id: 'nude', src: nude },
  { id: 'galaxy', src: galaxy },
  { id: 'french', src: french },
  { id: 'butterfly', src: butterfly },
  { id: 'pink', src: pink },
  { id: 'ombre', src: ombre },
  { id: 'glitter', src: glitter },
  { id: 'pedicure', src: pedicure },
] as const

export default function Gallery() {
  const { t } = useTranslation()
  const list = useRef<HTMLUListElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  const [open, setOpen] = useState<number | null>(null)

  const updateArrows = () => {
    const { scrollLeft, scrollWidth, clientWidth } = list.current!
    setAtStart(scrollLeft <= 1)
    setAtEnd(scrollLeft >= scrollWidth - clientWidth - 1)
  }

  const scroll = (direction: 1 | -1) => {
    const [first, second] = list.current!
      .children as HTMLCollectionOf<HTMLElement>
    const step = second.offsetLeft - first.offsetLeft
    list.current!.scrollBy({ left: direction * step })
  }

  return (
    <section
      id="galeria"
      aria-labelledby="galeria-heading"
      className="bg-beige pb-14 md:pb-20"
    >
      <div className="pearl gallery-pearl relative isolate grid items-end overflow-hidden px-5 pb-6">
        {/* As tall as the hero's canvas, as the pattern scales with its height. */}
        <PearlCanvas className="absolute top-1/2 -z-10 h-svh min-h-full w-full -translate-y-1/2" />
        <h2
          id="galeria-heading"
          className="section-heading mx-auto w-full max-w-5xl text-dark-brown"
        >
          {t('gallery.heading')}
        </h2>
      </div>
      <ul ref={list} onScroll={updateArrows} className="gallery-photos">
        {photos.map(({ id, src }, index) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => setOpen(index)}
              className="block w-full cursor-pointer"
            >
              <img
                src={src}
                alt={t(`gallery.photo.${id}`)}
                loading="lazy"
                className="aspect-square w-full object-cover"
              />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex justify-center gap-4">
        <IconButton
          label={t('gallery.previous')}
          icon={<ArrowIcon direction="left" />}
          onClick={() => scroll(-1)}
          disabled={atStart}
        />
        <IconButton
          label={t('gallery.next')}
          icon={<ArrowIcon />}
          onClick={() => scroll(1)}
          disabled={atEnd}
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
