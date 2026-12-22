import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDayFormat } from '../../hooks/useDateFormat.ts'
import { bookableDays, type VisitDay } from '../../lib/calendarRules.ts'
import { monthOf } from '../../lib/monthGrid.ts'
import MonthGrid from '../MonthGrid.tsx'

type DayProps = { day: number; isFree: boolean; isChosen: boolean; onPick: (day: number) => void }

const disc = 'mx-auto aspect-square w-full max-w-10'

function Day({ day, isFree, isChosen, onPick }: DayProps) {
    const formatDay = useDayFormat({ weekday: 'long', day: 'numeric', month: 'long' })
    const number = new Date(day).getUTCDate()

    if (!isFree) return <span className="opacity-40">{number}</span>

    return (
        <label className="relative flex h-11 cursor-pointer items-center px-0.5 has-disabled:cursor-auto">
            <input
                type="radio"
                name="day"
                value={new Date(day).toISOString().slice(0, 10)}
                aria-label={formatDay(day)}
                checked={isChosen}
                onChange={() => onPick(day)}
                className="sr-only"
            />
            <span className={`choice ${disc}`}>{number}</span>
        </label>
    )
}

type Props = { days: VisitDay[]; chosen: number; onPick: (day: number) => void }

export default function MonthCalendar({ days, chosen, onPick }: Props) {
    const { t } = useTranslation()
    const [browsed, setBrowsed] = useState<{ month: number; chosen: number }>()
    const month = browsed?.chosen === chosen ? browsed.month : monthOf(chosen)
    const freeDays = new Set(days.map(({ day }) => day))
    const [{ start, end }] = useState(() => bookableDays(Date.now()))

    const pick = (day: number) => {
        setBrowsed(undefined)
        onPick(day)
    }

    return (
        <fieldset className="min-w-0">
            <legend className="sr-only">{t('visitTime.day')}</legend>
            <MonthGrid
                month={month}
                firstDay={start}
                lastDay={end}
                onMonthChange={(browsedMonth) => setBrowsed({ month: browsedMonth, chosen })}
                renderDay={(day) => (
                    <Day
                        day={day}
                        isFree={freeDays.has(day)}
                        isChosen={day === chosen}
                        onPick={pick}
                    />
                )}
            />
        </fieldset>
    )
}
