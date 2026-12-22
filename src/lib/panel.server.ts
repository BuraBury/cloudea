import { allowOnly } from './access.server'
import { answerEmpty } from './answers.server'

const normalized = (email: string) => email.trim().toLowerCase()

export const panelEmails = () =>
    (process.env.PANEL_EMAILS ?? '').split(',').map(normalized).filter(Boolean)

export const isPanelEmail = (email = '') => panelEmails().includes(normalized(email))

export const panelOnly = allowOnly({ isAllowed: isPanelEmail, refuse: answerEmpty })
