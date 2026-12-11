import { useRef, useState } from 'react'
import { useInView } from 'motion/react'
import { useTranslation } from 'react-i18next'
import PhotoViewer from '../components/PhotoViewer.tsx'
import blue from '../assets/gallery/blue.webp'
import butterfly from '../assets/gallery/butterfly.webp'
import french from '../assets/gallery/french.webp'
import leopard from '../assets/gallery/leopard.webp'
import nude from '../assets/gallery/nude.webp'
import orange from '../assets/gallery/orange.webp'

// Each photo has its own slight tilt.
const photos = [
  { id: 'leopard', src: leopard, tilt: -4 },
  { id: 'orange', src: orange, tilt: 3 },
  { id: 'nude', src: nude, tilt: -2 },
  { id: 'blue', src: blue, tilt: 4 },
  { id: 'butterfly', src: butterfly, tilt: 2 },
  { id: 'french', src: french, tilt: -3 },
] as const

type RibbonProps = {
  /** The second run of photos, there only to make the loop seamless. */
  copy?: boolean
  /** Whether the ribbon is close enough to load every photo. */
  near: boolean
  onOpen: (index: number) => void
}

function Run({ copy = false, near, onOpen }: RibbonProps) {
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

/** How often the sentence is repeated: two halves that are the same, each wide
 *  enough for a very large screen. */
const phrases = 12

/** The studio's sentence, flowing above the photos the opposite way. Only the
 *  first one is read out, and the only one shown when motion is reduced. */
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

export default function Gallery() {
  const { t } = useTranslation()
  const [open, setOpen] = useState<number | null>(null)
  // The photos wait until the visitor is about two phone screens away, then
  // load together. With lazy loading alone, each one would only load as it
  // slides into view.
  const ribbon = useRef<HTMLDivElement>(null)
  const near = useInView(ribbon, { once: true, margin: '1500px 0px' })
  // The element that had focus before the viewer opened, to give it back.
  const opener = useRef<HTMLElement | null>(null)

  const openPhoto = (index: number) => {
    opener.current = document.activeElement as HTMLElement | null
    setOpen(index)
  }

  const close = () => {
    setOpen(null)
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
  }

  return (
    <section id="galeria" className="scroll-mt-16">
      {/* Not shown, but it still names the section for screen readers. */}
      <h2 className="sr-only">{t('gallery.heading')}</h2>
      <Phrase />
      {/* An endless ribbon of photos, flowing from left to right. */}
      <div ref={ribbon} className="ribbon overflow-hidden">
        <div className="ribbon-track flex w-max py-6">
          <Run near={near} onOpen={openPhoto} />
          <Run copy near={near} onOpen={openPhoto} />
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
          onClose={close}
        />
      )}
    </section>
  )
}
