import { createMiddleware } from '@tanstack/react-start'
import { answerEmpty } from './answers.server'
import { refuseBecauseOf } from './auth.server'
import { readSession } from './session.server'

type Access = {
    isAllowed: (email?: string) => boolean
    refuse: (status: 401 | 403) => Response
}

async function checkAccess({ isAllowed, refuse }: Access) {
    try {
        const session = await readSession()
        if (!session) return refuse(401)
        return isAllowed(session.user.email) ? session.user : refuse(403)
    } catch (error) {
        return refuseBecauseOf(error)
    }
}

export const allowOnly = (access: Access) =>
    createMiddleware().server(async ({ next }) => {
        const result = await checkAccess(access)
        return result instanceof Response ? result : next({ context: { user: result } })
    })

export const signedInOnly = allowOnly({ isAllowed: () => true, refuse: answerEmpty })
