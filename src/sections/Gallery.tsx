import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PhotoRow from '../components/gallery/PhotoRow.tsx'
import PhotoViewer from '../components/gallery/PhotoViewer.tsx'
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
        <Section id="galeria" className="py-section">
            <div className="px-gutter pb-6">
                <SectionHeading className="page-width">{t('gallery.heading')}</SectionHeading>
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
