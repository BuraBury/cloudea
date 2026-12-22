import { panelVisitsPath } from '../data/links.ts'
import type { AnswerResult, PanelVisit, RequestAnswer } from './panelRules.ts'
import { get, postJson } from './requests.ts'

export type PanelAccess = 'allowed' | 'refused' | 'failed'

export type PanelContent = { access: PanelAccess | 'signedOut'; visits?: PanelVisit[] }

export async function fetchPanel(signal: AbortSignal): Promise<PanelContent> {
    try {
        const response = await get(panelVisitsPath, signal)
        if (response.status === 401) return { access: 'signedOut' }
        if (response.status === 403) return { access: 'refused' }
        if (!response.ok) return { access: 'failed' }
        const { visits }: { visits: PanelVisit[] } = await response.json()
        return { access: 'allowed', visits }
    } catch {
        return { access: 'failed' }
    }
}

export const answerRequest = (answer: RequestAnswer): Promise<AnswerResult> =>
    postJson<AnswerResult>(panelVisitsPath, answer)
