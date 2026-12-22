import { useState } from 'react'
import { dateOf, salonDay, salonInstant } from '../lib/calendarRules.ts'

export function useVisitStart(firstDay: number, firstMinutes: number) {
    const [earliestDate] = useState(() => dateOf(salonDay(Date.now())))
    const [date, setDate] = useState(dateOf(firstDay))
    const [minutes, setMinutes] = useState(firstMinutes)
    // A date field is empty while its date is half typed.
    const day = date ? Date.parse(date) : firstDay

    return {
        earliestDate,
        date,
        minutes,
        start: new Date(salonInstant(day, minutes)).toISOString(),
        setDate,
        setMinutes,
    }
}

export type VisitStart = ReturnType<typeof useVisitStart>
