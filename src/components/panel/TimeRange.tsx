import { clockTime } from '../../lib/formats.ts'
import { earliest, latest, movedTo, type TimeRangeValue } from '../../lib/panelCalendar.ts'
import { SelectField } from '../TextField.tsx'

type FieldProps = {
    label: string
    value: number
    first?: number
    last?: number
    step: number
    disabled?: boolean
    onChange: (minutes: number) => void
}

export function TimeField(props: FieldProps) {
    const { label, value, first = earliest, last = latest, step, disabled, onChange } = props
    const count = (last - first) / step + 1
    const times = Array.from({ length: count }, (_, index) => first + index * step)

    return (
        <SelectField
            label={label}
            value={value}
            disabled={disabled}
            onChange={(event) => onChange(Number(event.target.value))}
        >
            {times.map((time) => (
                <option key={time} value={time}>
                    {clockTime(time)}
                </option>
            ))}
        </SelectField>
    )
}

type Props = { value: TimeRangeValue; step: number; onChange: (value: TimeRangeValue) => void }

export default function TimeRange({ value, step, onChange }: Props) {
    const { from, to } = value

    return (
        <div className="grid grid-cols-2 gap-4">
            <TimeField
                label="Od godziny"
                value={from}
                last={latest - step}
                step={step}
                onChange={(start) => onChange(movedTo(start, value))}
            />
            <TimeField
                label="Do godziny"
                value={to}
                first={from + step}
                step={step}
                onChange={(end) => onChange({ from, to: end })}
            />
        </div>
    )
}
