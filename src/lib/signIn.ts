import { sessionPath, signInCodePath, signInPath, signOutPath } from '../data/links.ts'
import type { Language } from '../i18n/languages.ts'
import { get, postJson } from './requests.ts'
import type { SignInProblem } from './signInRules.ts'
import { getHumanToken } from './turnstile.ts'

type Answer = { problem?: SignInProblem; email?: string }

const post = (path: string, body?: object): Promise<Answer> => postJson<Answer>(path, body)

export async function requestCode(
    email: string,
    checkBox: HTMLElement,
    language: Language,
): Promise<Answer> {
    const token = await getHumanToken(checkBox, language)
    return token ? post(signInCodePath, { email, token }) : { problem: 'notVerified' }
}

export const signIn = (email: string, code: string) => post(signInPath, { email, code })

export const signOut = () => post(signOutPath)

export type SessionState =
    | { status: 'loading' | 'failed'; email?: undefined; after?: undefined }
    | { status: 'signedOut'; email?: undefined; after?: 'signingOut' | 'expiry' }
    | { status: 'signedIn'; email: string; after?: 'signingIn' }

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
