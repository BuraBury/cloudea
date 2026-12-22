import { createFileRoute } from '@tanstack/react-router'
import { answerJson } from '../../lib/answers.server'
import { refuseBecauseOf } from '../../lib/auth.server'
import { readSession } from '../../lib/session.server'

export const Route = createFileRoute('/api/session')({
    server: {
        handlers: {
            GET: async () => {
                try {
                    const session = await readSession()
                    return answerJson({ email: session?.user.email ?? null })
                } catch (error) {
                    return refuseBecauseOf(error)
                }
            },
        },
    },
})
