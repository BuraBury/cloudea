import { useVisitPeriod } from '../../hooks/useVisitPeriod.ts'
import type { InTheWay } from '../../lib/panelCalendar.ts'

const kinds = { requested: 'prośba', confirmed: 'wizyta', blocked: 'blokada' }

function Obstacle({ entry }: { entry: InTheWay }) {
    const { day, hours } = useVisitPeriod(entry)
    return (
        <li className="wrap-anywhere">
            {kinds[entry.status]}
            {entry.name && ` – ${entry.name}`}, {day}, {hours}
        </li>
    )
}

type Props = { refusal: string; inTheWay?: InTheWay[] }

export default function TimeTaken({ refusal, inTheWay = [] }: Props) {
    if (inTheWay.length === 0) {
        return `${refusal}, bo ten czas był jeszcze zajęty. Spróbuj ponownie.`
    }
    return (
        <>
            <p>{refusal}. W tym czasie jest już:</p>
            <ul className="my-2 list-disc pl-5 font-medium">
                {inTheWay.map((entry) => (
                    <Obstacle key={entry.start} entry={entry} />
                ))}
            </ul>
            <p>Wybierz inne godziny albo najpierw zwolnij ten termin.</p>
        </>
    )
}
