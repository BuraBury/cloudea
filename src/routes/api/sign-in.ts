import { createFileRoute } from '@tanstack/react-router'
import { answerJson, readBody } from '../../lib/answers.server'
import { refuse, refuseBecauseOf, verifyCode } from '../../lib/auth.server'
import { rememberSession } from '../../lib/session.server'
import { codeLength, digitsOf, isEmail } from '../../lib/signInRules.ts'

export const Route = createFileRoute('/api/sign-in')({
    server: {
        handlers: {
            POST: async ({ request }) => {
                const { email, code: codeInput } = await readBody(request)
                const code = digitsOf(String(codeInput))
                if (!isEmail(email) || code.length !== codeLength) return refuse('wrongCode')

                try {
                    const session = await verifyCode(email, code)
                    if (!session) return refuse('wrongCode')
                    rememberSession(session)
                    return answerJson({ email: session.user.email })
                } catch (error) {
                    return refuseBecauseOf(error)
                }
            },
        },
    },
})
