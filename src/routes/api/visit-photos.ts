import { createFileRoute } from '@tanstack/react-router'
import { privateHeaders, refuseBecauseOf } from '../../lib/auth.server'
import { isBookingOpenFor } from '../../lib/bookingAccess.server'
import { isPhotoCount, photoProblemStatuses, type PhotoLinksAnswer } from '../../lib/photoRules.ts'
import { createUploadLinks } from '../../lib/photos.server'
import { readSession } from '../../lib/session.server'
import { errorCause } from '../../lib/supabase.server'

const answerWith = (answer: PhotoLinksAnswer) =>
    Response.json(answer, {
        status: answer.problem ? photoProblemStatuses[answer.problem] : 200,
        headers: privateHeaders,
    })

async function handleRequest(account: string, request: Request): Promise<PhotoLinksAnswer> {
    const { count } = Object(await request.json().catch(() => null))
    if (!isPhotoCount(count)) return { problem: 'invalidRequest' }

    try {
        const links = await createUploadLinks(account, count)
        return links ? { links } : { problem: 'tooManyPhotos' }
    } catch (error) {
        console.error('The upload links could not be created', errorCause(error))
        return { problem: 'unavailable' }
    }
}

export const Route = createFileRoute('/api/visit-photos')({
    server: {
        handlers: {
            POST: async ({ request }) => {
                try {
                    const session = await readSession()
                    if (!session) return answerWith({ problem: 'signedOut' })
                    const { user } = session
                    if (!isBookingOpenFor(user.email)) return answerWith({ problem: 'notOpen' })
                    return answerWith(await handleRequest(user.id, request))
                } catch (error) {
                    return refuseBecauseOf(error)
                }
            },
        },
    },
})
