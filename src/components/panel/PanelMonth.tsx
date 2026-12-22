import { useState } from 'react'
import { useDayFormat } from '../../hooks/useDateFormat.ts'
import { bookableDays, salonDay } from '../../lib/calendarRules.ts'
import { monthOf } from '../../lib/monthGrid.ts'
import { dayOf, type PanelVisit } from '../../lib/panelRules.ts'
import MonthGrid from '../MonthGrid.tsx'

type Props = { visits: PanelVisit[]; onPick: (day: number) => void }

export default function PanelMonth({ visits, onPick }: Props) {
    const formatDay = useDayFormat({ weekday: 'long', day: 'numeric', month: 'long' })
    const [now] = useState(Date.now)
    const [month, setMonth] = useState(monthOf(salonDay(now)))
    const visitDays = visits.map(dayOf)

    const renderDay = (day: number) => {
        const number = new Date(day).getUTCDate()
        const count = visitDays.filter((visitDay) => visitDay === day).length
        if (count === 0) return <span className="opacity-40">{number}</span>

        return (
            <button
                type="button"
                aria-label={`${formatDay(day)}, wizyty: ${count}`}
                onClick={() => onPick(day)}
                className="size-10 cursor-pointer rounded-full bg-blue transition-colors duration-300 hover:bg-brown hover:text-beige"
            >
                {number}
            </button>
        )
    }

    return (
        <MonthGrid
            month={month}
            firstDay={salonDay(now)}
            lastDay={Math.max(bookableDays(now).end, ...visitDays)}
            onMonthChange={setMonth}
            renderDay={renderDay}
        />
    )
}
