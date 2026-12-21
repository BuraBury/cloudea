import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDayFormat } from '../hooks/useDateFormat.ts'
import { bookableDays, salonDay, type VisitDay } from '../lib/calendarRules.ts'
import { monthOf, weeksOf } from '../lib/monthGrid.ts'
import IconButton from './IconButton.tsx'
import ChevronIcon from './icons/ChevronIcon.tsx'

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
    const formatMonth = useDayFormat({ month: 'long', year: 'numeric' })
    const formatWeekday = useDayFormat({ weekday: 'short' })
    const [browsed, setBrowsed] = useState<{ month: number; chosen: number }>()
    const month = browsed?.chosen === chosen ? browsed.month : monthOf(chosen)
    const weeks = weeksOf(month)
    const freeDays = new Set(days.map(({ day }) => day))
    const [now] = useState(Date.now)
    const today = salonDay(now)
    const { start, end } = bookableDays(now)

    const moveMonth = (step: 1 | -1) => setBrowsed({ month: monthOf(month, step), chosen })
    const pick = (day: number) => {
        setBrowsed(undefined)
        onPick(day)
    }

    return (
        <fieldset className="min-w-0">
            <legend className="sr-only">{t('visitTime.day')}</legend>
            <div className="mb-3 flex items-center gap-x-3">
                <p aria-live="polite" className="flex-1 font-medium">
                    {formatMonth(month)}
                </p>
                <IconButton
                    label={t('visitTime.previousMonth')}
                    icon={<ChevronIcon className="rotate-90" />}
                    onClick={() => moveMonth(-1)}
                    disabled={month <= monthOf(start)}
                />
                <IconButton
                    label={t('visitTime.nextMonth')}
                    icon={<ChevronIcon className="-rotate-90" />}
                    onClick={() => moveMonth(1)}
                    disabled={month >= monthOf(end)}
                />
            </div>
            <table className="month-grid table-fixed text-center">
                <thead>
                    <tr>
                        {weeks[0].map((day) => (
                            <th key={day} scope="col" className="h-8 text-sm font-normal">
                                {formatWeekday(day)}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {weeks.map((week) => (
                        <tr key={week[0]}>
                            {week.map((day) => (
                                <td
                                    key={day}
                                    aria-current={day === today ? 'date' : undefined}
                                    className="h-11 p-0 aria-[current=date]:font-semibold"
                                >
                                    {monthOf(day) === month && (
                                        <Day
                                            day={day}
                                            isFree={freeDays.has(day)}
                                            isChosen={day === chosen}
                                            onPick={pick}
                                        />
                                    )}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </fieldset>
    )
}
