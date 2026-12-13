import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PearlBackground from '../components/PearlBackground.tsx'
import PhotoRow from '../components/PhotoRow.tsx'
import PhotoViewer from '../components/PhotoViewer.tsx'
import { Section, SectionHeading } from '../components/Section.tsx'
import { galleryPhotos } from '../data/gallery.ts'

export default function Gallery() {
  const { t } = useTranslation()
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
      <PhotoRow photos={photos} onOpen={setOpenIndex} />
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
