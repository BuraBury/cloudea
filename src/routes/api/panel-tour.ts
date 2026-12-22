import { createFileRoute } from '@tanstack/react-router'
import { answerEmpty } from '../../lib/answers.server'
import { rememberTourSeen } from '../../lib/auth.server'
import { logError } from '../../lib/errors.server'
import { panelOnly } from '../../lib/panel.server'

export const Route = createFileRoute('/api/panel/tour')({
    server: {
        middleware: [panelOnly],
        handlers: {
            POST: async ({ context }) => {
                try {
                    await rememberTourSeen(context.user.id)
                    return answerEmpty(204)
                } catch (error) {
                    logError('The seen tour could not be saved', error)
                    return answerEmpty(503)
                }
            },
        },
    },
})
