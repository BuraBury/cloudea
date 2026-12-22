import { vi } from 'vitest'
import { botCheckUrl } from '../lib/turnstile.server'

export const humanToken = 'human'

export const answerBotCheck = (init?: RequestInit) =>
    Response.json({ success: JSON.parse(String(init?.body)).response === humanToken })

const realFetch = globalThis.fetch

vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) =>
    input === botCheckUrl ? Promise.resolve(answerBotCheck(init)) : realFetch(input, init),
)
