import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { PhotoChoice } from '../../hooks/usePhotoChoice.ts'
import { mostPhotos } from '../../lib/photoRules.ts'
import CloseIcon from '../icons/CloseIcon.tsx'
import PhotoIcon from '../icons/PhotoIcon.tsx'
import IconButton from '../IconButton.tsx'

// Without HEIC in the list, iPhones hand over their photos as JPEG.
const readableTypes = 'image/jpeg,image/png,image/webp'

function PhotoPreview({ file, label }: { file: Blob; label: string }) {
    const image = useRef<HTMLImageElement>(null)

    useEffect(() => {
        const preview = URL.createObjectURL(file)
        image.current!.src = preview
        return () => URL.revokeObjectURL(preview)
    }, [file])

    return <img ref={image} alt={label} className="aspect-square w-full rounded-xs object-cover" />
}

type Props = { choice: PhotoChoice; isLocked: boolean }

export default function PhotoField({ choice, isLocked }: Props) {
    const { t } = useTranslation()
    const input = useRef<HTMLInputElement>(null)
    const button = useRef<HTMLButtonElement>(null)
    const { photos, add, remove, isPreparing, mistake } = choice
    const isFull = photos.length >= mostPhotos

    const removeAndFocus = (key: string) => {
        remove(key)
        button.current?.focus()
    }

    return (
        <div>
            {photos.length > 0 && (
                <ul className="mb-3 grid grid-cols-3 gap-3">
                    {photos.map(({ key, file }, index) => (
                        <li key={key} className="relative">
                            <PhotoPreview
                                file={file}
                                label={t('visitDetails.photo', { number: index + 1 })}
                            />
                            <IconButton
                                label={t('visitDetails.removePhoto', { number: index + 1 })}
                                icon={<CloseIcon />}
                                disabled={isLocked}
                                onClick={() => removeAndFocus(key)}
                                className="absolute top-1 right-1 bg-beige"
                            />
                        </li>
                    ))}
                </ul>
            )}
            <input
                ref={input}
                type="file"
                accept={readableTypes}
                multiple
                hidden
                aria-label={t('visitDetails.addPhotos')}
                onChange={({ target }) => {
                    const files = [...(target.files ?? [])]
                    target.value = ''
                    void add(files)
                }}
            />
            <button
                ref={button}
                type="button"
                aria-disabled={isFull || isPreparing || isLocked}
                onClick={() => {
                    if (!isFull && !isPreparing && !isLocked) input.current?.click()
                }}
                className="group flex cursor-pointer items-center gap-3 rounded-full pr-4 text-left outline-brown aria-disabled:pointer-events-none aria-disabled:opacity-50"
            >
                <span className="grid size-14 shrink-0 place-items-center rounded-full border border-brown transition-colors duration-300 group-hover:bg-brown group-hover:text-beige">
                    <PhotoIcon />
                </span>
                {t('visitDetails.addPhotos')}
            </button>
            <p aria-live="polite" className="leading-snug not-empty:mt-2">
                {isPreparing && t('visitDetails.preparingPhotos')}
            </p>
            <p aria-live="polite" className="leading-snug text-red not-empty:mt-2">
                {mistake && t(`visitDetails.photoMistake.${mistake}`, { most: mostPhotos })}
            </p>
        </div>
    )
}
