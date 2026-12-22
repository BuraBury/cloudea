import { AuthClient, isAuthError, type AuthError, type User } from '@supabase/supabase-js'
import { getRequestHeader } from '@tanstack/react-start/server'
import { problemStatuses, type SignInProblem } from './signInRules.ts'

type Answer = { data: unknown; error: AuthError | null }
type DataOf<A extends Answer> = Extract<A, { error: null }>['data']

const answerTimeoutMs = 3_000
const emailTimeoutMs = 15_000

export const privateHeaders = { 'Cache-Control': 'private, no-store' }

// Counts Supabase's limits per visitor instead of for all visitors of this server together.
const visitorAddress = (): Record<string, string> => {
    const address = getRequestHeader('cf-connecting-ip')
    return address ? { 'sb-forwarded-for': address } : {}
}

const createAuthClient = () =>
    new AuthClient({
        url: `${process.env.SUPABASE_URL}/auth/v1`,
        headers: { apikey: process.env.SUPABASE_SECRET_KEY, ...visitorAddress() },
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
    })

const rejectAfter = (ms: number) => {
    const signal = AbortSignal.timeout(ms)
    return new Promise<never>((_, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason))
    })
}

async function askAuth<A extends Answer>(
    question: (auth: InstanceType<typeof AuthClient>) => Promise<A>,
    timeoutMs = answerTimeoutMs,
): Promise<DataOf<A>> {
    const { data, error } = await Promise.race([
        question(createAuthClient()),
        rejectAfter(timeoutMs),
    ])
    if (error) throw error
    return data
}

export const sendCode = (email: string) =>
    askAuth((auth) => auth.signInWithOtp({ email }), emailTimeoutMs)

export const verifyCode = async (email: string, token: string) =>
    (await askAuth((auth) => auth.verifyOtp({ email, token, type: 'email' }))).session

export const readUser = async (accessToken: string) =>
    (await askAuth((auth) => auth.getUser(accessToken))).user

export const refreshSession = async (refreshToken: string) =>
    (await askAuth((auth) => auth.refreshSession({ refresh_token: refreshToken }))).session

export const endSession = (accessToken: string) =>
    askAuth((auth) => auth.admin.signOut(accessToken, 'local'))

export const hasSeenTour = ({ app_metadata }: User) => app_metadata.has_seen_tour === true

export const rememberTourSeen = (userId: string) =>
    askAuth((auth) => auth.admin.updateUserById(userId, { app_metadata: { has_seen_tour: true } }))

function problemIn(error: unknown): SignInProblem {
    if (!isAuthError(error)) return 'unavailable'
    // Supabase uses the same code for the pause between two emails and for the hourly limit.
    if (/only request this after \d+ second/.test(error.message)) return 'tooSoon'
    if (error.status === 429) return 'tooMany'
    if (error.code === 'otp_expired') return 'wrongCode'
    if (error.code === 'validation_failed' || error.code === 'email_address_invalid') {
        return 'invalidEmail'
    }
    return 'unavailable'
}

export const refuse = (problem: SignInProblem) =>
    Response.json({ problem }, { status: problemStatuses[problem], headers: privateHeaders })

export function refuseBecauseOf(error: unknown) {
    const problem = problemIn(error)
    if (problem === 'unavailable') console.error('Supabase Auth did not answer as expected', error)
    return refuse(problem)
}
