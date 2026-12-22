import { useState } from 'react'
import { mostPhotos } from '../lib/photoRules.ts'
import { shrinkPhoto } from '../lib/shrinkPhoto.ts'
import type { ChosenPhoto } from '../lib/visitPhotos.ts'
import { createRequestKey } from '../lib/visitRequest.ts'

export type PhotoMistake = 'tooMany' | 'unreadable'

export function usePhotoChoice() {
    const [photos, setPhotos] = useState<ChosenPhoto[]>([])
    const [isPreparing, setIsPreparing] = useState(false)
    const [mistake, setMistake] = useState<PhotoMistake>()

    const add = async (files: File[]) => {
        const accepted = files.slice(0, mostPhotos - photos.length)
        setMistake(accepted.length < files.length ? 'tooMany' : undefined)
        setIsPreparing(true)
        // One at a time, because several large photos at once can exceed the memory of a phone.
        for (const original of accepted) {
            try {
                const photo = { key: createRequestKey(), file: await shrinkPhoto(original) }
                setPhotos((chosen) => [...chosen, photo])
            } catch {
                setMistake('unreadable')
            }
        }
        setIsPreparing(false)
    }
    const remove = (key: string) => {
        setMistake(undefined)
        setPhotos((chosen) => chosen.filter((photo) => photo.key !== key))
    }

    return { photos, setPhotos, add, remove, isPreparing, mistake }
}

export type PhotoChoice = ReturnType<typeof usePhotoChoice>
