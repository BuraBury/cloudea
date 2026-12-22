import type { Language } from '../i18n/languages.ts'
import type { ChosenItem, Selection } from './bookingRules.ts'
import { salonDay } from './calendarRules.ts'
import { isEmail } from './signInRules.ts'
import { findInvalidFields, tidy, tidyDetails } from './visitRules.ts'

export const lengthStep = 30
export const longestVisit = 12 * 60

export const isId = (id: unknown): id is number => Number.isSafeInteger(id)

export const isVisitLength = (minutes: unknown): minutes is number =>
    typeof minutes === 'number' &&
    minutes >= lengthStep &&
    minutes <= longestVisit &&
    minutes % lengthStep === 0

export type PanelVisit = {
    id: number
    status: 'requested' | 'confirmed'
    start: string
    expiresAt: string | null
    items: ChosenItem[]
    price: number
    minutes: number
    name: string | null
    phone: string | null
    email: string | null
    message: string | null
    photos: string[]
    language: Language
    inBooksy: boolean
}

export type ClientContact = { name: string; phone: string; email: string }

export type ContactField = keyof ClientContact

export type KnownClient = {
    id: number
    name: string
    phone: string | null
    email: string | null
    hasConfirmedEmail: boolean
}

export type VisitChange =
    | {
          change: 'add'
          start: string
          minutes: number
          selection: Selection
          clientId?: number
          client: ClientContact & { language: Language }
      }
    | { change: 'move'; id: number; start: string }
    | { change: 'cancel'; id: number; message: string }

export function tidyClient(input: { [Field in ContactField]?: unknown }): ClientContact {
    const { name, phone } = tidyDetails(input)
    return { name, phone, email: tidy(input.email) }
}

export function findInvalidClientFields({ email, ...details }: ClientContact) {
    const fields: ContactField[] = findInvalidFields({ ...details, message: '' }).filter(
        (field) => field !== 'message',
    )
    return email && !isEmail(email) ? [...fields, 'email' as const] : fields
}

export const hasEmail = (client: KnownClient, email: string) =>
    client.email !== null && client.email.toLowerCase() === tidy(email).toLowerCase()

export function searchableContact(input: { phone?: unknown; email?: unknown }) {
    const { phone, email } = tidyClient(input)
    const invalid = findInvalidClientFields({ name: '', phone, email })
    const contact = {
        phone: invalid.includes('phone') ? undefined : phone,
        email: invalid.includes('email') || !email ? undefined : email,
    }
    return contact.phone || contact.email ? contact : undefined
}

export const dayOf = ({ start }: Pick<PanelVisit, 'start'>) => salonDay(Date.parse(start))

export const daySummaryId = (day: number) => `day-${day}`

export const monthId = 'panel-month'

export type PanelAction = 'visit' | 'block' | 'hours'

export const actionButtonId = (action: PanelAction) => `action-${action}`

export type RequestAnswer =
    | { id: number; answer: 'confirm'; minutes: number }
    | { id: number; answer: 'decline'; message: string }

export type PanelAnswer = RequestAnswer | { id: number; answer: 'blockedInBooksy' }

export function withAnswer(visits: PanelVisit[], answer: PanelAnswer): PanelVisit[] {
    if (answer.answer === 'decline') return visits.filter(({ id }) => id !== answer.id)
    const changes: Partial<PanelVisit> =
        answer.answer === 'confirm'
            ? { status: 'confirmed', minutes: answer.minutes, expiresAt: null }
            : { inBooksy: true }
    return visits.map((visit) => (visit.id === answer.id ? { ...visit, ...changes } : visit))
}

export const answerProblemStatuses = {
    invalidAnswer: 400,
    notWaiting: 409,
    timeTaken: 409,
    unavailable: 503,
} as const

export type AnswerResult = {
    problem?: keyof typeof answerProblemStatuses
    takenFrom?: string | null
}
