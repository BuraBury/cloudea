import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import CareLink from '../components/CareLink.tsx'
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
      <div className="relative isolate flex h-(--gallery-header) flex-col justify-between">
        <PearlBackground />
        <CareLink />
        <div className="shrink-0 px-gutter pb-6 max-sm:pt-4">
          <SectionHeading className="page-width text-dark-brown">
            {t('gallery.heading')}
          </SectionHeading>
        </div>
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
