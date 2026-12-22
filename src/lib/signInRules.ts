export const codeLength = 8

const longestEmail = 254

export const problemStatuses = {
    invalidEmail: 400,
    wrongCode: 400,
    notVerified: 403,
    tooSoon: 429,
    tooMany: 429,
    unavailable: 503,
} as const

export type SignInProblem = keyof typeof problemStatuses

export const isEmail = (value: unknown): value is string =>
    typeof value === 'string' &&
    value.length <= longestEmail &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

export const digitsOf = (text: string) => text.replace(/\D/g, '')
