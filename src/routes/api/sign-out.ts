import { createFileRoute } from '@tanstack/react-router'
import { answerEmpty } from '../../lib/answers.server'
import { signOut } from '../../lib/session.server'

export const Route = createFileRoute('/api/sign-out')({
    server: {
        handlers: {
            POST: async () => {
                await signOut()
                return answerEmpty(204)
            },
        },
    },
})
