import { createFileRoute } from '@tanstack/react-router'
import { answerWith, readBody } from '../../lib/answers.server'
import { bookingOnly } from '../../lib/bookingAccess.server'
import { logError } from '../../lib/errors.server'
import { isPhotoCount, photoProblemStatuses, type PhotoLinksAnswer } from '../../lib/photoRules.ts'
import { createUploadLinks } from '../../lib/photos.server'

async function handleRequest(account: string, request: Request): Promise<PhotoLinksAnswer> {
    const { count } = await readBody(request)
    if (!isPhotoCount(count)) return { problem: 'invalidRequest' }

    try {
        const links = await createUploadLinks(account, count)
        return links ? { links } : { problem: 'tooManyPhotos' }
    } catch (error) {
        logError('The upload links could not be created', error)
        return { problem: 'unavailable' }
    }
}

export const Route = createFileRoute('/api/visit-photos')({
    server: {
        middleware: [bookingOnly],
        handlers: {
            POST: async ({ context, request }) =>
                answerWith(await handleRequest(context.user.id, request), photoProblemStatuses),
        },
    },
})
