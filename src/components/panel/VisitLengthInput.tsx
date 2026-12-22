import { useDuration } from '../../hooks/useDuration.ts'
import { isVisitLength, lengthStep } from '../../lib/panelRules.ts'
import IconButton from '../IconButton.tsx'

type Props = { minutes: number; hours: string; onChange: (minutes: number) => void }

export default function VisitLengthInput({ minutes, hours, onChange }: Props) {
    const step = (label: string, sign: string, next: number) => (
        <IconButton
            label={label}
            icon={<span className="text-2xl leading-none">{sign}</span>}
            disabled={!isVisitLength(next)}
            onClick={() => onChange(next)}
        />
    )

    return (
        <div role="group" aria-label="Czas wizyty" className="flex items-center justify-between">
            {step('Krócej o 30 minut', '−', minutes - lengthStep)}
            <p aria-live="polite" className="text-center leading-snug">
                <span className="block font-medium">{useDuration(minutes)}</span>
                {hours}
            </p>
            {step('Dłużej o 30 minut', '+', minutes + lengthStep)}
        </div>
    )
}
