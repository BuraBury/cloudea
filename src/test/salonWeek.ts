import { dayMs } from '../lib/calendarRules.ts'

export function salonWeekIn(year: number) {
    const january10 = Date.UTC(year, 0, 10)
    const friday = january10 + ((5 - new Date(january10).getUTCDay() + 7) % 7) * dayMs
    return { monday: friday - 4 * dayMs, friday }
}
