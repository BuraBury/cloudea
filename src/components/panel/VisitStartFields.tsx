import type { VisitStart } from '../../hooks/useVisitStart.ts'
import { blockStep, latest } from '../../lib/panelCalendar.ts'
import DateField from './DateField.tsx'
import { TimeField } from './TimeRange.tsx'

type Props = { visitStart: VisitStart; onChange: () => void }

export default function VisitStartFields({ visitStart, onChange }: Props) {
    return (
        <div className="grid gap-x-4 gap-y-5 min-[22rem]:grid-cols-2">
            <DateField
                label="Dzień"
                value={visitStart.date}
                min={visitStart.earliestDate}
                onChange={(date) => {
                    visitStart.setDate(date)
                    onChange()
                }}
            />
            <TimeField
                label="Godzina"
                value={visitStart.minutes}
                last={latest - blockStep}
                step={blockStep}
                onChange={(minutes) => {
                    visitStart.setMinutes(minutes)
                    onChange()
                }}
            />
        </div>
    )
}
