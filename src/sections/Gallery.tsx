import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PearlBackground from '../components/PearlBackground.tsx'
import PhotoArrows from '../components/PhotoArrows.tsx'
import PhotoViewer from '../components/PhotoViewer.tsx'
import { Section, SectionHeading } from '../components/Section.tsx'
import { galleryPhotos } from '../data/gallery.ts'
import { useCarousel } from '../hooks/useCarousel.ts'

export default function Gallery() {
  const { t } = useTranslation()
  const { list, atStart, atEnd, updateEnds, move } = useCarousel()
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const photos = galleryPhotos.map(({ id, src }) => ({
    src,
    alt: t(`gallery.photo.${id}`),
  }))

  return (
    <Section id="galeria" className="pb-section">
      <div className="relative isolate grid h-(--gallery-pearl) items-end px-gutter pb-6">
        <PearlBackground />
        <SectionHeading
          sectionId="galeria"
          className="page-width text-dark-brown"
        >
          {t('gallery.heading')}
        </SectionHeading>
      </div>
      <ul
        ref={list}
        onScroll={updateEnds}
        className="relative -my-2 flex snap-x snap-mandatory scroll-px-gutter scrollbar-none gap-5 overflow-x-auto px-gutter py-2 motion-safe:scroll-smooth md:gap-8"
      >
        {photos.map(({ src, alt }, index) => (
          <li key={src} className="w-(--gallery-photo) shrink-0 snap-start">
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              className="block w-full cursor-pointer"
            >
              <img
                src={src}
                alt={alt}
                loading="lazy"
                className="aspect-square w-full object-cover"
              />
            </button>
          </li>
        ))}
      </ul>
      <div className="grid h-(--gallery-arrows) items-end">
        <PhotoArrows onMove={move} atStart={atStart} atEnd={atEnd} />
      </div>
      {openIndex !== null && (
        <PhotoViewer
          photos={photos}
          index={openIndex}
          onChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </Section>
  )
}
