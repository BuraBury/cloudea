import { getRequestHeader } from '@tanstack/react-start/server'
import { logError } from './errors.server'

export const botCheckUrl = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

const answerTimeoutMs = 3_000

type Verdict = { success: boolean; 'error-codes'?: string[] }

export async function isHuman(token: unknown) {
    if (typeof token !== 'string') return false
    try {
        const response = await fetch(botCheckUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                secret: process.env.TURNSTILE_SECRET_KEY,
                response: token,
                remoteip: getRequestHeader('cf-connecting-ip'),
            }),
            signal: AbortSignal.timeout(answerTimeoutMs),
        })
        const verdict: Verdict = await response.json()
        if (!verdict.success) console.warn('Turnstile refused a token', verdict['error-codes'])
        return verdict.success === true
    } catch (error) {
        logError('Turnstile did not answer as expected', error)
        return false
    }
}
