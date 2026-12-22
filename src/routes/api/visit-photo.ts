import { createFileRoute } from '@tanstack/react-router'
import { signedInOnly } from '../../lib/access.server'
import { answerEmpty, privateHeaders } from '../../lib/answers.server'
import { logError } from '../../lib/errors.server'
import { isPanelEmail } from '../../lib/panel.server'
import { isPhotoId } from '../../lib/photoRules.ts'
import { createPhotoLink, findPhoto } from '../../lib/photos.server'

async function openPhoto(id: string, account?: string) {
    try {
        if (!isPhotoId(id) || !(await findPhoto(id, account))) return answerEmpty(404)
        const headers = { ...privateHeaders, Location: await createPhotoLink(id) }
        return new Response(null, { status: 302, headers })
    } catch (error) {
        logError('A photo could not be opened', error)
        return answerEmpty(503)
    }
}

export const Route = createFileRoute('/api/visit-photos/$id')({
    server: {
        middleware: [signedInOnly],
        handlers: {
            GET: ({ context: { user }, params }) =>
                openPhoto(params.id, isPanelEmail(user.email) ? undefined : user.id),
        },
    },
})
