import { salonDay } from '../lib/calendarRules.ts'
import type { PanelVisit } from '../lib/panelRules.ts'
import { useSalonTimeFormat } from './useDateFormat.ts'

export function useVisitPeriod({ start, minutes }: Pick<PanelVisit, 'start' | 'minutes'>) {
    const formatDay = useSalonTimeFormat({ weekday: 'long', day: 'numeric', month: 'long' })
    const formatHour = useSalonTimeFormat({ hour: 'numeric', minute: '2-digit' })
    const from = Date.parse(start)
    const to = from + minutes * 60_000
    const isOneDay = salonDay(from) === salonDay(to)

    return {
        day: formatDay(from),
        hours: isOneDay
            ? `${formatHour(from)}–${formatHour(to)}`
            : `${formatHour(from)} – ${formatDay(to)}, ${formatHour(to)}`,
    }
}
