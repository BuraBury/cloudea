import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useDayFormat } from '../hooks/useDateFormat.ts'
import { salonDay } from '../lib/calendarRules.ts'
import { monthOf, weeksOf } from '../lib/monthGrid.ts'
import IconButton from './IconButton.tsx'
import ChevronIcon from './icons/ChevronIcon.tsx'

type Props = {
    month: number
    firstDay: number
    lastDay: number
    onMonthChange: (month: number) => void
    renderDay: (day: number) => ReactNode
}

export default function MonthGrid({ month, firstDay, lastDay, onMonthChange, renderDay }: Props) {
    const { t } = useTranslation()
    const formatMonth = useDayFormat({ month: 'long', year: 'numeric' })
    const formatWeekday = useDayFormat({ weekday: 'short' })
    const [today] = useState(() => salonDay(Date.now()))
    const weeks = weeksOf(month)

    return (
        <>
            <div className="mb-3 flex items-center gap-x-3">
                <p aria-live="polite" className="flex-1 font-medium">
                    {formatMonth(month)}
                </p>
                <IconButton
                    label={t('visitTime.previousMonth')}
                    icon={<ChevronIcon className="rotate-90" />}
                    onClick={() => onMonthChange(monthOf(month, -1))}
                    disabled={month <= monthOf(firstDay)}
                />
                <IconButton
                    label={t('visitTime.nextMonth')}
                    icon={<ChevronIcon className="-rotate-90" />}
                    onClick={() => onMonthChange(monthOf(month, 1))}
                    disabled={month >= monthOf(lastDay)}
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
                                    {monthOf(day) === month && renderDay(day)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    )
}
