import { useState, type RefObject } from 'react'
import { useDaySpan } from '../../hooks/useDaySpan.ts'
import { useVisitPeriod } from '../../hooks/useVisitPeriod.ts'
import { usualHours, type ChangedDay } from '../../lib/calendarRules.ts'
import { clockTime } from '../../lib/formats.ts'
import { changeHours } from '../../lib/panel.ts'
import { longestSpan, hoursStep, visitsOutside, type DayHours } from '../../lib/panelCalendar.ts'
import type { PanelVisit } from '../../lib/panelRules.ts'
import WarningIcon from '../icons/WarningIcon.tsx'
import CalendarForm from './CalendarForm.tsx'
import DateField from './DateField.tsx'
import TimeRange from './TimeRange.tsx'

const usualOpening = { opens: 8, closes: 20 }

const hoursText = (day: number) => {
    const hours = usualHours(day)
    return hours ? `${clockTime(hours.opens * 60)}–${clockTime(hours.closes * 60)}` : 'zamknięte'
}

function AffectedVisit({ visit }: { visit: PanelVisit }) {
    const { day, hours } = useVisitPeriod(visit)
    return (
        <li className="font-medium wrap-anywhere">
            {visit.name}, {day}, {hours}
        </li>
    )
}

function VisitsWarning({ visits }: { visits: PanelVisit[] }) {
    if (visits.length === 0) return
    return (
        <>
            <p>
                <WarningIcon className="mr-2 inline align-text-bottom text-yellow" />
                Poza tymi godzinami są już wizyty lub prośby:
            </p>
            <ul className="my-2 list-disc pl-5">
                {visits.map((visit) => (
                    <AffectedVisit key={visit.id} visit={visit} />
                ))}
            </ul>
            <p>Ta zmiana ich nie odwoła.</p>
        </>
    )
}

type Props = {
    title: RefObject<HTMLHeadingElement | null>
    day: number
    visits: PanelVisit[]
    changedDays: ChangedDay[]
    onSaved: () => void
    onCancel: () => void
}

export default function HoursForm(props: Props) {
    const { title, day, visits, changedDays, onSaved, onCancel } = props
    const span = useDaySpan(day)
    const { from, to, isOneDay } = span
    const [chosenHours, setHours] = useState<DayHours>()
    const [isSending, setIsSending] = useState(false)
    const [refusal, setRefusal] = useState<string>()

    const suggestedHours = (): DayHours => {
        if (!isOneDay) return 'closed'
        const change = changedDays.find((changed) => changed.day === span.start)
        if (change) return change.hours ?? 'closed'
        return usualHours(span.start) ? 'closed' : usualOpening
    }
    const hours = chosenHours ?? suggestedHours()
    const customHours = typeof hours === 'object' ? hours : undefined

    const save = async () => {
        if (span.end - span.start >= longestSpan) {
            return setRefusal('Wybierz najwyżej rok naraz.')
        }
        setIsSending(true)
        const { problem } = await changeHours({ from, to, hours })
        setIsSending(false)
        if (problem) setRefusal('Nie udało się zapisać godzin. Spróbuj ponownie.')
        else onSaved()
    }
    const option = (label: string, value: DayHours, isChosen: boolean) => (
        <label className="flex min-h-12 cursor-pointer items-center gap-3 leading-snug">
            <input
                type="radio"
                name="hours"
                checked={isChosen}
                onChange={() => setHours(value)}
                className="liquid-radio size-5 shrink-0 cursor-pointer"
            />
            {label}
        </label>
    )

    return (
        <CalendarForm
            title={title}
            heading="Zmień godziny otwarcia"
            submitLabel="Zapisz"
            isSending={isSending}
            refusal={refusal}
            onSubmit={() => void save()}
            onCancel={onCancel}
        >
            <div className="grid gap-4 min-[22rem]:grid-cols-2">
                <DateField
                    label="Od dnia"
                    value={from}
                    min={span.earliestDate}
                    onChange={(date) => {
                        span.changeFrom(date)
                        setRefusal(undefined)
                    }}
                />
                <DateField
                    label="Do dnia"
                    value={to}
                    min={from}
                    onChange={(date) => {
                        span.changeTo(date)
                        setRefusal(undefined)
                    }}
                />
            </div>
            <fieldset className="min-w-0">
                <legend className="sr-only">Godziny otwarcia</legend>
                {option('Zamknięte', 'closed', hours === 'closed')}
                {option('Inne godziny', usualHours(span.start) ?? usualOpening, !!customHours)}
                {option(
                    isOneDay ? `Jak zwykle (${hoursText(span.start)})` : 'Jak zwykle',
                    'usual',
                    hours === 'usual',
                )}
            </fieldset>
            {customHours && (
                <TimeRange
                    value={{ from: customHours.opens * 60, to: customHours.closes * 60 }}
                    step={hoursStep}
                    onChange={({ from, to }) => setHours({ opens: from / 60, closes: to / 60 })}
                />
            )}
            {customHours && !isOneDay && (
                <p className="leading-snug">
                    Te godziny będą obowiązywać każdego dnia, także w dni zwykle zamknięte.
                </p>
            )}
            <div aria-live="polite" className="leading-snug empty:-mt-5">
                <VisitsWarning visits={visitsOutside(visits, span, hours)} />
            </div>
        </CalendarForm>
    )
}
