import {
    panelAccessPath,
    sessionPath,
    signInCodePath,
    signInPath,
    signOutPath,
} from '../data/links.ts'
import type { SignInProblem } from './signInRules.ts'

const answerTimeoutMs = 20_000

type Answer = { problem?: SignInProblem; email?: string }

async function post(path: string, body?: object): Promise<Answer> {
    try {
        const response = await fetch(path, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(answerTimeoutMs),
        })
        return response.status === 204 ? {} : await response.json()
    } catch {
        return { problem: 'unavailable' }
    }
}

const get = (path: string, signal: AbortSignal) =>
    fetch(path, { signal: AbortSignal.any([signal, AbortSignal.timeout(answerTimeoutMs)]) })

export const requestCode = (email: string) => post(signInCodePath, { email })

export const signIn = (email: string, code: string) => post(signInPath, { email, code })

export const signOut = () => post(signOutPath)

export type SessionState =
    | { status: 'loading' | 'failed' | 'signedOut'; email?: undefined }
    | { status: 'signedIn'; email: string }

export async function fetchSession(signal: AbortSignal): Promise<SessionState> {
    try {
        const response = await get(sessionPath, signal)
        if (!response.ok) return { status: 'failed' }
        const { email }: { email?: string | null } = await response.json()
        return email ? { status: 'signedIn', email } : { status: 'signedOut' }
    } catch {
        return { status: 'failed' }
    }
}

export type PanelAccess = 'allowed' | 'refused' | 'signedOut' | 'failed'

export async function fetchPanelAccess(signal: AbortSignal): Promise<PanelAccess> {
    try {
        const { ok, status } = await get(panelAccessPath, signal)
        if (ok) return 'allowed'
        if (status === 401) return 'signedOut'
        return status === 403 ? 'refused' : 'failed'
    } catch {
        return 'failed'
    }
}
