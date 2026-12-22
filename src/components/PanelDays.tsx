import { useDayFormat } from '../hooks/useDateFormat.ts'
import { useVisitPeriod } from '../hooks/useVisitPeriod.ts'
import { dayHeadingId, dayOf, type PanelVisit } from '../lib/panelRules.ts'
import CheckIcon from './icons/CheckIcon.tsx'
import ChevronIcon from './icons/ChevronIcon.tsx'
import QuestionIcon from './icons/QuestionIcon.tsx'
import WarningIcon from './icons/WarningIcon.tsx'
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

export default function PanelDays({ visits }: { visits: PanelVisit[] }) {
    const formatDay = useDayFormat({ weekday: 'long', day: 'numeric', month: 'long' })
    const days = [...new Set(visits.map(dayOf))]

    return days.map((day) => (
        <section key={day} className="mt-6">
            <h2
                id={dayHeadingId(day)}
                tabIndex={-1}
                className="font-medium outline-hidden first-letter:uppercase"
            >
                {formatDay(day)}
            </h2>
            <ul className="mt-1 divide-y divide-brown/30 border-y border-brown/30">
                {visits
                    .filter((visit) => dayOf(visit) === day)
                    .map((visit) => (
                        <li key={visit.id}>
                            {visit.status === 'confirmed' ? (
                                <ConfirmedVisit visit={visit} />
                            ) : (
                                <WaitingVisit visit={visit} />
                            )}
                        </li>
                    ))}
            </ul>
        </section>
    ))
}
