import { useState } from 'react'
import { dateOf, salonDay } from '../lib/calendarRules.ts'

export function useDaySpan(firstDay: number, lastDay = firstDay) {
    const [earliestDate] = useState(() => dateOf(Math.min(firstDay, salonDay(Date.now()))))
    const [from, setFrom] = useState(dateOf(firstDay))
    const [chosenEnd, setChosenEnd] = useState(lastDay > firstDay ? dateOf(lastDay) : '')
    const to = chosenEnd || from

    return {
        earliestDate,
        from,
        to,
        start: Date.parse(from),
        end: Date.parse(to),
        isOneDay: from === to,
        changeFrom: (date: string) => {
            setFrom(date)
            if (date > chosenEnd) setChosenEnd('')
        },
        changeTo: setChosenEnd,
    }
}
