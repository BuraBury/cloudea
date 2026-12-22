import {
    panelBlocksPath,
    panelClientsPath,
    panelTourPath,
    panelHoursPath,
    panelVisitChangesPath,
    panelVisitsPath,
} from '../data/links.ts'
import type { BlockChange, ChangeResult, HoursChange, PanelCalendar } from './panelCalendar.ts'
import type {
    AnswerResult,
    ClientContact,
    KnownClient,
    PanelAnswer,
    VisitChange,
} from './panelRules.ts'
import { get, postJson } from './requests.ts'

export type PanelAccess = 'allowed' | 'refused' | 'failed'

export type PanelContent = { access: PanelAccess | 'signedOut'; calendar?: PanelCalendar }

export async function fetchPanel(signal: AbortSignal): Promise<PanelContent> {
    try {
        const response = await get(panelVisitsPath, signal)
        if (response.status === 401) return { access: 'signedOut' }
        if (response.status === 403) return { access: 'refused' }
        if (!response.ok) return { access: 'failed' }
        return { access: 'allowed', calendar: await response.json() }
    } catch {
        return { access: 'failed' }
    }
}

export const sendAnswer = (answer: PanelAnswer): Promise<AnswerResult> =>
    postJson<AnswerResult>(panelVisitsPath, answer)

export const changeVisit = (change: VisitChange): Promise<ChangeResult> =>
    postJson<ChangeResult>(panelVisitChangesPath, change)

export async function findClients(contact: Pick<ClientContact, 'phone' | 'email'>) {
    const answer = await postJson<{ clients?: KnownClient[] }>(panelClientsPath, contact)
    return 'clients' in answer ? (answer.clients ?? []) : []
}

export const finishTour = () => postJson(panelTourPath)

export const changeBlock = (change: BlockChange): Promise<ChangeResult> =>
    postJson<ChangeResult>(panelBlocksPath, change)

export const changeHours = (change: HoursChange): Promise<ChangeResult> =>
    postJson<ChangeResult>(panelHoursPath, change)
