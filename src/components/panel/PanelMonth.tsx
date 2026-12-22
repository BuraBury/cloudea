import { useState } from 'react'
import { useDayFormat } from '../../hooks/useDateFormat.ts'
import { bookableDays, salonDay } from '../../lib/calendarRules.ts'
import { fullDay } from '../../lib/formats.ts'
import { monthOf } from '../../lib/monthGrid.ts'
import {
    daysWithFreeTimes,
    panelDays,
    type PanelCalendar,
    type PanelDay,
} from '../../lib/panelCalendar.ts'
import MonthGrid from '../MonthGrid.tsx'
import { monthId } from './panelElements.ts'

const summaryOf = ({ visits, blocks, change }: PanelDay) =>
    [
        visits.length > 0 && `wizyty: ${visits.length}`,
        blocks.length > 0 && `blokady: ${blocks.length}`,
        change && (change.hours ? 'zmienione godziny' : 'zamknięte'),
    ].filter(Boolean)

const freeTimesLabel = 'wolne terminy'

type Props = { calendar: PanelCalendar; onPick: (day: number) => void }

export default function PanelMonth({ calendar, onPick }: Props) {
    const formatDay = useDayFormat(fullDay)
    const [now] = useState(Date.now)
    const [month, setMonth] = useState(monthOf(salonDay(now)))
    const days = panelDays(calendar)
    const freeDays = daysWithFreeTimes(calendar, now)

    const renderDay = (day: number) => {
        const number = new Date(day).getUTCDate()
        const entry = days.find((panelDay) => panelDay.day === day)
        const isFree = freeDays.has(day)
        const isBooked = entry !== undefined && entry.visits.length > 0
        const look = `size-10 rounded-full ${isBooked ? 'bg-blue' : isFree ? 'border-2 border-blue' : ''}`

        if (!entry && !isFree) return <span className="opacity-40">{number}</span>
        if (!entry) {
            return (
                <span className={`inline-grid place-items-center ${look}`}>
                    {number}
                    <span className="sr-only">, {freeTimesLabel}</span>
                </span>
            )
        }

        return (
            <button
                type="button"
                aria-label={[
                    formatDay(day),
                    ...summaryOf(entry),
                    ...(isFree && !isBooked ? [freeTimesLabel] : []),
                ].join(', ')}
                onClick={() => onPick(day)}
                className={`cursor-pointer transition-colors duration-300 hover:bg-brown hover:text-beige ${look}`}
            >
                {number}
            </button>
        )
    }

    return (
        <section
            id={monthId}
            aria-label="Miesiąc"
            tabIndex={-1}
            className="max-w-sm scroll-mt-28 self-start outline-hidden max-lg:mt-4 max-lg:mb-4 lg:sticky lg:top-28"
        >
            <MonthGrid
                month={month}
                firstDay={salonDay(now)}
                lastDay={Math.max(bookableDays(now).end, ...days.map(({ day }) => day))}
                onMonthChange={setMonth}
                renderDay={renderDay}
            />
        </section>
    )
}
