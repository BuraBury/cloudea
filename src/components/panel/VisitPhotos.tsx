import { useState } from 'react'
import { visitPhotosPath } from '../../data/links.ts'
import PhotoViewer from '../gallery/PhotoViewer.tsx'

export default function VisitPhotos({ ids }: { ids: string[] }) {
    const [openIndex, setOpenIndex] = useState<number>()
    const photos = ids.map((id, index) => ({
        src: `${visitPhotosPath}/${id}`,
        alt: `Zdjęcie ${index + 1}`,
    }))

    return (
        <>
            <ul className="mt-2 grid max-w-md grid-cols-3 gap-3">
                {photos.map(({ src, alt }, index) => (
                    <li key={src}>
                        <button
                            type="button"
                            aria-label={`${alt}, powiększ`}
                            onClick={() => setOpenIndex(index)}
                            className="block w-full cursor-pointer"
                        >
                            <img
                                src={src}
                                alt=""
                                loading="lazy"
                                className="aspect-square w-full rounded-xs object-cover"
                            />
                        </button>
                    </li>
                ))}
            </ul>
            {openIndex !== undefined && (
                <PhotoViewer
                    photos={photos}
                    index={openIndex}
                    onChange={setOpenIndex}
                    onClose={() => setOpenIndex(undefined)}
                />
            )}
        </>
    )
}
