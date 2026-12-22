import { showAndFocus } from '../../lib/focus.ts'

export type PanelAction = 'visit' | 'block' | 'hours'

export const monthId = 'panel-month'
export const tabId = (tab: string) => `tab-${tab}`
export const daySummaryId = (day: number) => `day-${day}`
export const actionButtonId = (action: PanelAction) => `action-${action}`

export const showMonth = () => showAndFocus(document.getElementById(monthId))

export function showDay(day: number) {
    const summary = document.getElementById(daySummaryId(day))
    const details = summary?.closest('details')
    details?.setAttribute('open', '')
    ;(details ?? summary)?.scrollIntoView({ block: 'start' })
    summary?.focus({ preventScroll: true })
}
