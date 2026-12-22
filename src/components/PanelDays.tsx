import { useDayFormat } from '../hooks/useDateFormat.ts'
import { useVisitPeriod } from '../hooks/useVisitPeriod.ts'
import { salonDay } from '../lib/calendarRules.ts'
import type { PanelVisit } from '../lib/panelRules.ts'
import CheckIcon from './icons/CheckIcon.tsx'
import ChevronIcon from './icons/ChevronIcon.tsx'
import QuestionIcon from './icons/QuestionIcon.tsx'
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

    return (
        <details className="group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 leading-snug [&::-webkit-details-marker]:hidden">
                <span>
                    {hours} <span className="font-medium wrap-anywhere">{visit.name}</span>
                    <CheckIcon className="ml-2 inline align-text-bottom text-green" />
                    <span className="sr-only">, potwierdzona</span>
                </span>
                <ChevronIcon className="shrink-0 transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none" />
            </summary>
            <div className="pt-1 pb-5">
                <PanelVisitRows visit={visit} />
            </div>
        </details>
    )
}

const dayOf = ({ start }: PanelVisit) => salonDay(Date.parse(start))

export default function PanelDays({ visits }: { visits: PanelVisit[] }) {
    const formatDay = useDayFormat({ weekday: 'long', day: 'numeric', month: 'long' })
    const days = [...new Set(visits.map(dayOf))]

    return days.map((day) => (
        <section key={day} className="mt-6">
            <h3 className="font-medium first-letter:uppercase">{formatDay(day)}</h3>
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
