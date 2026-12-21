import { createFileRoute } from '@tanstack/react-router'
import { privateHeaders, refuse, refuseBecauseOf, verifyCode } from '../../lib/auth.server'
import { rememberSession } from '../../lib/session.server'
import { codeLength, digitsOf, isEmail } from '../../lib/signInRules.ts'

export const Route = createFileRoute('/api/sign-in')({
    server: {
        handlers: {
            POST: async ({ request }) => {
                const body = await request
                    .json<{ email?: unknown; code?: unknown }>()
                    .catch(() => null)
                const code = digitsOf(String(body?.code))
                if (!isEmail(body?.email) || code.length !== codeLength) return refuse('wrongCode')

                try {
                    const session = await verifyCode(body.email, code)
                    if (!session) return refuse('wrongCode')
                    rememberSession(session)
                    return Response.json({ email: session.user.email }, { headers: privateHeaders })
                } catch (error) {
                    return refuseBecauseOf(error)
                }
            },
        },
    },
})
