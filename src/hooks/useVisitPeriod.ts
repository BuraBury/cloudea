import { salonDay } from '../lib/calendarRules.ts'
import { fullDay, hourAndMinute } from '../lib/formats.ts'
import { entryEnd } from '../lib/panelCalendar.ts'
import type { PanelVisit } from '../lib/panelRules.ts'
import { useSalonTimeFormat } from './useDateFormat.ts'

export function useVisitPeriod({ start, minutes }: Pick<PanelVisit, 'start' | 'minutes'>) {
    const formatDay = useSalonTimeFormat(fullDay)
    const formatHour = useSalonTimeFormat(hourAndMinute)
    const from = Date.parse(start)
    const to = entryEnd({ start, minutes })
    const isOneDay = salonDay(from) === salonDay(to)

    return {
        day: formatDay(from),
        hours: isOneDay
            ? `${formatHour(from)}–${formatHour(to)}`
            : `${formatHour(from)} – ${formatDay(to)}, ${formatHour(to)}`,
    }
}
