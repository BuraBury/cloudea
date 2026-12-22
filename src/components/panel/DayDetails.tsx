import type { ReactNode, SyntheticEvent } from 'react'
import type { ChangedDay } from '../../lib/calendarRules.ts'
import { openingHours } from '../../lib/formats.ts'
import PlusMinusIcon from '../icons/PlusMinusIcon.tsx'
import { daySummaryId } from './panelElements.ts'

function changedHours({ hours }: ChangedDay) {
    if (!hours) return 'zamknięte'
    return `otwarte ${openingHours(hours)}`
}

// Closing the day above moves this one up, and not every browser corrects the scroll position.
function keepInView({ currentTarget: day }: SyntheticEvent<HTMLDetailsElement>) {
    if (day.open && day.getBoundingClientRect().top < 0) day.scrollIntoView()
}

type Props = {
    day: number
    heading: string
    count?: number
    change?: ChangedDay
    startsOpen: boolean
    children?: ReactNode
}

const dayRow =
    'flex min-h-12 items-center justify-between gap-4 border-b border-brown/30 font-medium'

export default function DayDetails({
    day,
    heading,
    count = 0,
    change,
    startsOpen,
    children,
}: Props) {
    const title = (
        <span className="py-2 leading-snug">
            <span className="flex gap-1">
                <h2 className="first-letter:uppercase">{heading}</h2>
                {count > 0 && <span>({count})</span>}
            </span>
            {change && <span className="font-normal">{changedHours(change)}</span>}
        </span>
    )

    if (!children) {
        return (
            <div id={daySummaryId(day)} tabIndex={-1} className={`mt-4 scroll-mt-28 ${dayRow}`}>
                {title}
            </div>
        )
    }
    return (
        <details
            name="day"
            open={startsOpen}
            onToggle={keepInView}
            className="group/day mt-4 scroll-mt-28"
        >
            <summary id={daySummaryId(day)} className={dayRow}>
                {title}
                <PlusMinusIcon className="shrink-0" plusClassName="group-open/day:hidden" />
            </summary>
            {children}
        </details>
    )
}
