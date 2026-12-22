import {
    isAuthError,
    isAuthSessionMissingError,
    type Session as AuthSession,
    type User,
} from '@supabase/supabase-js'
import { getCookie, getRequest, setCookie } from '@tanstack/react-start/server'
import { logError } from './errors.server'
import { endSession, readUser, refreshSession } from './auth.server'

type Session = { accessToken: string; user: User }

const refreshTokenSeconds = 90 * 24 * 60 * 60

const endedSessionCodes = [
    'bad_jwt',
    'user_not_found',
    'user_banned',
    'session_expired',
    'refresh_token_not_found',
    'refresh_token_already_used',
    'validation_failed',
]

// Safari and phones on the local network refuse Secure cookies from the http development server.
const isSecure = () => !import.meta.env.DEV || getRequest().url.startsWith('https:')

const cookieName = (token: 'access' | 'refresh') => (isSecure() ? `__Host-${token}` : token)

const writeCookie = (token: 'access' | 'refresh', value: string, maxAge: number) =>
    setCookie(cookieName(token), value, {
        httpOnly: true,
        secure: isSecure(),
        sameSite: 'lax',
        path: '/',
        maxAge,
    })

export function rememberSession({ access_token, refresh_token, expires_in }: AuthSession) {
    writeCookie('access', access_token, expires_in)
    writeCookie('refresh', refresh_token, refreshTokenSeconds)
}

function forgetSession() {
    writeCookie('access', '', 0)
    writeCookie('refresh', '', 0)
}

const hasEnded = (error: unknown) =>
    isAuthSessionMissingError(error) ||
    (isAuthError(error) && endedSessionCodes.includes(String(error.code)))

async function unlessEnded<T>(answer: Promise<T>) {
    try {
        return await answer
    } catch (error) {
        if (hasEnded(error)) return
        throw error
    }
}

async function renewSession(refreshToken: string): Promise<Session | undefined> {
    const renewed = await unlessEnded(refreshSession(refreshToken))
    if (!renewed) return
    rememberSession(renewed)
    return { accessToken: renewed.access_token, user: renewed.user }
}

export async function readSession(): Promise<Session | undefined> {
    const accessToken = getCookie(cookieName('access'))
    const refreshToken = getCookie(cookieName('refresh'))
    if (!accessToken && !refreshToken) return

    const user = accessToken && (await unlessEnded(readUser(accessToken)))
    if (user) return { accessToken, user }

    const renewed = refreshToken && (await renewSession(refreshToken))
    if (renewed) return renewed
    forgetSession()
}

export async function signOut() {
    try {
        const session = await readSession()
        if (session) await unlessEnded(endSession(session.accessToken))
    } catch (error) {
        logError('The session could not be ended in Supabase', error)
    }
    forgetSession()
}
