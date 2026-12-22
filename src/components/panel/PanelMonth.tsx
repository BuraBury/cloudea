import { useState } from 'react'
import { useDayFormat } from '../../hooks/useDateFormat.ts'
import { bookableDays, salonDay } from '../../lib/calendarRules.ts'
import { monthOf } from '../../lib/monthGrid.ts'
import { panelDays, type PanelCalendar, type PanelDay } from '../../lib/panelCalendar.ts'
import MonthGrid from '../MonthGrid.tsx'

const summaryOf = ({ visits, blocks, change }: PanelDay) =>
    [
        visits.length > 0 && `wizyty: ${visits.length}`,
        blocks.length > 0 && `blokady: ${blocks.length}`,
        change && (change.hours ? 'zmienione godziny' : 'zamknięte'),
    ].filter(Boolean)

type Props = { calendar: PanelCalendar; onPick: (day: number) => void }

export default function PanelMonth({ calendar, onPick }: Props) {
    const formatDay = useDayFormat({ weekday: 'long', day: 'numeric', month: 'long' })
    const [now] = useState(Date.now)
    const [month, setMonth] = useState(monthOf(salonDay(now)))
    const days = panelDays(calendar)

    const renderDay = (day: number) => {
        const number = new Date(day).getUTCDate()
        const entry = days.find((panelDay) => panelDay.day === day)
        if (!entry) return <span className="opacity-40">{number}</span>

        return (
            <button
                type="button"
                aria-label={[formatDay(day), ...summaryOf(entry)].join(', ')}
                onClick={() => onPick(day)}
                className={`size-10 cursor-pointer rounded-full transition-colors duration-300 hover:bg-brown hover:text-beige ${entry.visits.length > 0 ? 'bg-blue' : 'border border-brown'}`}
            >
                {number}
            </button>
        )
    }

    return (
        <MonthGrid
            month={month}
            firstDay={salonDay(now)}
            lastDay={Math.max(bookableDays(now).end, ...days.map(({ day }) => day))}
            onMonthChange={setMonth}
            renderDay={renderDay}
        />
    )
}
