import {
    panelAccessPath,
    sessionPath,
    signInCodePath,
    signInPath,
    signOutPath,
} from '../data/links.ts'
import { answerTimeoutMs, postJson } from './postJson.ts'
import type { SignInProblem } from './signInRules.ts'

type Answer = { problem?: SignInProblem; email?: string }

const post = (path: string, body?: object): Promise<Answer> => postJson<Answer>(path, body)

const get = (path: string, signal: AbortSignal) =>
    fetch(path, { signal: AbortSignal.any([signal, AbortSignal.timeout(answerTimeoutMs)]) })

export const requestCode = (email: string) => post(signInCodePath, { email })

export const signIn = (email: string, code: string) => post(signInPath, { email, code })

export const signOut = () => post(signOutPath)

export type SessionState =
    | { status: 'loading' | 'failed' | 'signedOut'; email?: undefined; hasExpired?: boolean }
    | { status: 'signedIn'; email: string; hasExpired?: undefined }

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
