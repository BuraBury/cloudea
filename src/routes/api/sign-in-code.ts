import { createFileRoute } from '@tanstack/react-router'
import { answerEmpty, readBody } from '../../lib/answers.server'
import { refuse, refuseBecauseOf, sendCode } from '../../lib/auth.server'
import { isEmail } from '../../lib/signInRules.ts'
import { isHuman } from '../../lib/turnstile.server'

export const Route = createFileRoute('/api/sign-in-code')({
    server: {
        handlers: {
            POST: async ({ request }) => {
                const { email, token } = await readBody(request)
                if (!isEmail(email)) return refuse('invalidEmail')
                if (!(await isHuman(token))) return refuse('notVerified')

                try {
                    await sendCode(email)
                    return answerEmpty(204)
                } catch (error) {
                    return refuseBecauseOf(error)
                }
            },
        },
    },
})
