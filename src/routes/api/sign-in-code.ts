import { createFileRoute } from '@tanstack/react-router'
import { privateHeaders, refuse, refuseBecauseOf, sendCode } from '../../lib/auth.server'
import { isEmail } from '../../lib/signInRules.ts'

export const Route = createFileRoute('/api/sign-in-code')({
    server: {
        handlers: {
            POST: async ({ request }) => {
                const body = await request.json<{ email?: unknown }>().catch(() => null)
                if (!isEmail(body?.email)) return refuse('invalidEmail')

                try {
                    await sendCode(body.email)
                    return new Response(null, { status: 204, headers: privateHeaders })
                } catch (error) {
                    return refuseBecauseOf(error)
                }
            },
        },
    },
})
