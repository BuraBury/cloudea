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
      className="section relative flow-root bg-beige px-0 pt-0 md:pt-0"
    >
      <h2 id="galeria-heading" className="sr-only">
        {t('gallery.heading')}
      </h2>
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
