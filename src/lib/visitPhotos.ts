import { visitPhotosPath } from '../data/links.ts'
import type { PhotoLink, PhotoLinksAnswer, PhotoProblem } from './photoRules.ts'
import { postJson } from './requests.ts'

const uploadTimeoutMs = 60_000

export type ChosenPhoto = { key: string; file: Blob; link?: PhotoLink; isUploaded?: boolean }

async function upload(photo: ChosenPhoto): Promise<ChosenPhoto> {
    if (!photo.link || photo.isUploaded) return photo
    try {
        const response = await fetch(photo.link.uploadUrl, {
            method: 'PUT',
            headers: { 'Content-Type': 'image/jpeg' },
            body: photo.file,
            signal: AbortSignal.timeout(uploadTimeoutMs),
        })
        if (response.ok) return { ...photo, isUploaded: true }
        const { code }: { code?: string } = await response.json()
        // After a lost answer the file is already there.
        return code === 'KeyAlreadyExists'
            ? { ...photo, isUploaded: true }
            : { ...photo, link: undefined }
    } catch {
        return photo
    }
}

type Uploaded = { photos: ChosenPhoto[]; problem?: PhotoProblem }

async function addLinks(photos: ChosenPhoto[]): Promise<Uploaded> {
    const count = photos.filter(({ link }) => !link).length
    if (count === 0) return { photos }

    const answer: PhotoLinksAnswer = await postJson<PhotoLinksAnswer>(visitPhotosPath, { count })
    const { links = [], problem } = answer
    const unused = [...links]
    return {
        photos: photos.map((photo) => (photo.link ? photo : { ...photo, link: unused.shift() })),
        problem,
    }
}

export async function uploadPhotos(photos: ChosenPhoto[]): Promise<Uploaded> {
    const linked = await addLinks(photos)
    if (linked.problem) return linked

    const uploaded = await Promise.all(linked.photos.map(upload))
    const isComplete = uploaded.every(({ isUploaded }) => isUploaded)
    return { photos: uploaded, problem: isComplete ? undefined : 'unavailable' }
}
