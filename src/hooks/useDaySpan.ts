import { useState } from 'react'
import { dateOf, salonDay } from '../lib/calendarRules.ts'

export function useDaySpan(firstDay: number, lastDay = firstDay) {
    const [earliestDate] = useState(() => dateOf(Math.min(firstDay, salonDay(Date.now()))))
    const [from, setFrom] = useState(dateOf(firstDay))
    const [chosenEnd, setChosenEnd] = useState(lastDay > firstDay ? dateOf(lastDay) : undefined)
    const to = chosenEnd ?? from
    // A date field is empty while its date is half typed.
    const lastDate = to || from

    return {
        earliestDate,
        from,
        to,
        start: Date.parse(from),
        end: Date.parse(lastDate),
        isOneDay: from === lastDate,
        changeFrom: (date: string) => {
            setFrom(date)
            if (chosenEnd && date > chosenEnd) setChosenEnd(undefined)
        },
        changeTo: setChosenEnd,
    }
}
