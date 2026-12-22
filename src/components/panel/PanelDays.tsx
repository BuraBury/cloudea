import type { SyntheticEvent } from 'react'
import { useDayFormat } from '../../hooks/useDateFormat.ts'
import { useVisitPeriod } from '../../hooks/useVisitPeriod.ts'
import { daySummaryId, dayOf, type PanelVisit } from '../../lib/panelRules.ts'
import CheckIcon from '../icons/CheckIcon.tsx'
import ChevronIcon from '../icons/ChevronIcon.tsx'
import PlusMinusIcon from '../icons/PlusMinusIcon.tsx'
import QuestionIcon from '../icons/QuestionIcon.tsx'
import WarningIcon from '../icons/WarningIcon.tsx'
import PanelVisitRows from './PanelVisitRows.tsx'

function WaitingVisit({ visit }: { visit: PanelVisit }) {
    const { hours } = useVisitPeriod(visit)

    return (
        <p className="py-3 leading-snug">
            {hours} <span className="wrap-anywhere">{visit.name}</span>
            <QuestionIcon className="ml-2 inline align-text-bottom text-red" />
            <span className="block text-red">czeka na odpowiedź</span>
        </p>
    )
}

function ConfirmedVisit({ visit }: { visit: PanelVisit }) {
    const { hours } = useVisitPeriod(visit)
    const StatusIcon = visit.inBooksy ? CheckIcon : WarningIcon

    return (
        <details className="group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 leading-snug [&::-webkit-details-marker]:hidden">
                <span>
                    {hours} <span className="font-medium wrap-anywhere">{visit.name}</span>
                    <StatusIcon
                        className={`ml-2 inline align-text-bottom ${visit.inBooksy ? 'text-green' : 'text-yellow'}`}
                    />
                    <span className="sr-only">, potwierdzona</span>
                    {!visit.inBooksy && <span className="block">zablokuj ten czas w Booksy</span>}
                </span>
                <ChevronIcon className="shrink-0 transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none" />
            </summary>
            <div className="pt-1 pb-5">
                <PanelVisitRows visit={visit} />
            </div>
        </details>
    )
}

// Closing the day above moves this one up, and not every browser corrects the scroll position.
function keepInView({ currentTarget: day }: SyntheticEvent<HTMLDetailsElement>) {
    if (day.open && day.getBoundingClientRect().top < 0) day.scrollIntoView()
}

type DayProps = { day: number; visits: PanelVisit[]; startsOpen: boolean }

function Day({ day, visits, startsOpen }: DayProps) {
    const formatDay = useDayFormat({ weekday: 'long', day: 'numeric', month: 'long' })

    return (
        <details
            name="day"
            open={startsOpen}
            onToggle={keepInView}
            className="group/day mt-4 scroll-mt-28"
        >
            <summary
                id={daySummaryId(day)}
                className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 border-b border-brown/30 font-medium [&::-webkit-details-marker]:hidden"
            >
                <span className="flex gap-1">
                    <h2 className="first-letter:uppercase">{formatDay(day)}</h2>
                    <span>({visits.length})</span>
                </span>
                <PlusMinusIcon className="shrink-0" plusClassName="group-open/day:hidden" />
            </summary>
            <ul className="divide-y divide-brown/30 border-b border-brown/30">
                {visits.map((visit) => (
                    <li key={visit.id}>
                        {visit.status === 'confirmed' ? (
                            <ConfirmedVisit visit={visit} />
                        ) : (
                            <WaitingVisit visit={visit} />
                        )}
                    </li>
                ))}
            </ul>
        </details>
    )
}

export default function PanelDays({ visits }: { visits: PanelVisit[] }) {
    const days = [...new Set(visits.map(dayOf))]

    return days.map((day, index) => (
        <Day
            key={day}
            day={day}
            visits={visits.filter((visit) => dayOf(visit) === day)}
            startsOpen={index === 0}
        />
    ))
}
