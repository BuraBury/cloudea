import { createFileRoute } from '@tanstack/react-router'
import { privateHeaders, refuseBecauseOf } from '../../lib/auth.server'
import { isPanelEmail } from '../../lib/panel.server'
import { isPhotoId } from '../../lib/photoRules.ts'
import { createPhotoLink, findPhoto } from '../../lib/photos.server'
import { readSession } from '../../lib/session.server'
import { errorCause } from '../../lib/supabase.server'

const refuseWith = (status: number) => new Response(null, { status, headers: privateHeaders })

async function openPhoto(id: string, account?: string) {
    try {
        if (!isPhotoId(id) || !(await findPhoto(id, account))) return refuseWith(404)
        const headers = { ...privateHeaders, Location: await createPhotoLink(id) }
        return new Response(null, { status: 302, headers })
    } catch (error) {
        console.error('A photo could not be opened', errorCause(error))
        return refuseWith(503)
    }
}

export const Route = createFileRoute('/api/visit-photos/$id')({
    server: {
        handlers: {
            GET: async ({ params }) => {
                try {
                    const session = await readSession()
                    if (!session) return refuseWith(401)
                    const { user } = session
                    return openPhoto(params.id, isPanelEmail(user.email) ? undefined : user.id)
                } catch (error) {
                    return refuseBecauseOf(error)
                }
            },
        },
    },
})
