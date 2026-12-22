import { createMiddleware } from '@tanstack/react-start'
import { privateHeaders, refuseBecauseOf } from './auth.server'
import { readSession } from './session.server'

const normalized = (email: string) => email.trim().toLowerCase()

export const panelEmails = () =>
    (process.env.PANEL_EMAILS ?? '').split(',').map(normalized).filter(Boolean)

export const isPanelEmail = (email = '') => panelEmails().includes(normalized(email))

const refuseWith = (status: number) => new Response(null, { status, headers: privateHeaders })

async function checkAccess() {
    try {
        const session = await readSession()
        if (!session) return refuseWith(401)
        return isPanelEmail(session.user.email) ? session.user : refuseWith(403)
    } catch (error) {
        return refuseBecauseOf(error)
    }
}

export const panelOnly = createMiddleware().server(async ({ next }) => {
    const access = await checkAccess()
    return access instanceof Response ? access : next({ context: { user: access } })
})
