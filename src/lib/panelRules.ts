import type { Language } from '../i18n/languages.ts'
import type { ChosenItem } from './bookingRules.ts'
import { salonDay } from './calendarRules.ts'

export const lengthStep = 30
export const longestVisit = 12 * 60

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
    message: string | null
    language: Language
    inBooksy: boolean
}

export const dayOf = ({ start }: Pick<PanelVisit, 'start'>) => salonDay(Date.parse(start))

export const daySummaryId = (day: number) => `day-${day}`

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
