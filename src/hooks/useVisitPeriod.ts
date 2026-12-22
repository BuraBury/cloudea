import type { PanelVisit } from '../lib/panelRules.ts'
import { useSalonTimeFormat } from './useDateFormat.ts'

export function useVisitPeriod({ start, minutes }: Pick<PanelVisit, 'start' | 'minutes'>) {
    const formatDay = useSalonTimeFormat({ weekday: 'long', day: 'numeric', month: 'long' })
    const formatHour = useSalonTimeFormat({ hour: 'numeric', minute: '2-digit' })
    const from = Date.parse(start)

    return {
        day: formatDay(from),
        hours: `${formatHour(from)}–${formatHour(from + minutes * 60_000)}`,
    }
}
