import type { ChosenItem, Selection } from './bookingRules.ts'
import { dayMs } from './calendarRules.ts'

export const requestsNeedConfirmation: boolean = true

export const upcomingLimit = 2

export const unansweredFor = '12 hours'

// The privacy page promises this.
export const clientsKeptFor = '12 months'

// On the day before the visit, in salon time.
export const reminderTime = '08:00'

export const longest = { name: 100, phone: 30, message: 500 }

const fewestPhoneDigits = 9
const mostPhoneDigits = 17

export const visitProblemStatuses = {
    signedOut: 401,
    notOpen: 403,
    invalidRequest: 400,
    invalidDetails: 400,
    timeTaken: 409,
    limitReached: 409,
    photosMissing: 409,
    unavailable: 503,
} as const

export type VisitProblem = keyof typeof visitProblemStatuses

export type ClientDetails = { name: string; phone: string; message: string }

export type DetailField = keyof ClientDetails

export type VisitRequest = {
    key: string
    selection: Selection
    start: string
    details: ClientDetails
    photos: string[]
    language: string
}

export type SavedVisit = {
    start: string
    expiresAt: string | null
    items: ChosenItem[]
    price: number
    minutes: number
}

export type VisitAnswer = {
    visit?: SavedVisit
    problem?: VisitProblem
    invalidFields?: DetailField[]
}

export const isRequestKey = (value: unknown): value is string =>
    typeof value === 'string' && /^[0-9a-f]{32}$/.test(value)

export const holdUntil = (start: number, now: number) => Math.min(start, now + dayMs)

const withoutUnstorable = (text: string) => text.replace(/(?!\n)[\p{Cc}\p{Cs}]/gu, ' ')

export const tidy = (value: unknown) =>
    typeof value === 'string' ? withoutUnstorable(value).trim() : ''

export const tidyDetails = (input: { [Field in DetailField]?: unknown }): ClientDetails => ({
    name: tidy(input.name).replace(/\s+/g, ' '),
    phone: tidy(input.phone).replace(/\s+/g, ' '),
    message: tidy(input.message),
})

const isName = (name: string) => name.length <= longest.name && /\p{L}/u.test(name)

export const onlyPhoneCharacters = (text: string) => text.replace(/[^\d\s()+./–-]/g, '')

function isPhone(phone: string) {
    const digits = phone.replace(/\D/g, '')
    return (
        phone.length <= longest.phone &&
        /^\(?\+?[\d\s()./–-]+$/.test(phone) &&
        digits.length >= fewestPhoneDigits &&
        digits.length <= mostPhoneDigits &&
        !/^(\d)\1*$/.test(digits)
    )
}

export function findInvalidFields({ name, phone, message }: ClientDetails): DetailField[] {
    const fields: DetailField[] = []
    if (!isName(name)) fields.push('name')
    if (!isPhone(phone)) fields.push('phone')
    if (message.length > longest.message) fields.push('message')
    return fields
}
