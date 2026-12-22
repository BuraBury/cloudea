import { useVisitPeriod } from '../../hooks/useVisitPeriod.ts'
import type { PanelVisit } from '../../lib/panelRules.ts'
import Button from '../Button.tsx'
import WarningIcon from '../icons/WarningIcon.tsx'

type OnBlocked = (visit: PanelVisit) => void

function BooksyTask({ visit, onBlocked }: { visit: PanelVisit; onBlocked: OnBlocked }) {
    const { day, hours } = useVisitPeriod(visit)

    return (
        <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-brown/30 py-4 leading-snug">
            <p className="min-w-0">
                <span className="font-medium wrap-anywhere">{visit.name}</span>
                <WarningIcon className="ml-2 inline align-text-bottom text-yellow" />
                <span className="block">
                    {day}, {hours}
                </span>
            </p>
            <Button variant="secondary" onClick={() => onBlocked(visit)}>
                Zablokowane
            </Button>
        </li>
    )
}

type Props = { visits: PanelVisit[]; onBlocked: OnBlocked }

export default function BooksyTasks({ visits, onBlocked }: Props) {
    if (visits.length === 0)
        return <p className="mt-3">Wszystkie wizyty są zablokowane w Booksy.</p>
    return (
        <ul>
            {visits.map((visit) => (
                <BooksyTask key={visit.id} visit={visit} onBlocked={onBlocked} />
            ))}
        </ul>
    )
}
